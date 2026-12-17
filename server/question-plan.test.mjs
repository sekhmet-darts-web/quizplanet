import test from 'node:test';
import assert from 'node:assert/strict';
import {planQuestions} from './question-plan.mjs';

test('Lot de 50 sur catalogue vide et priorité aux catégories déficitaires', () => {
  assert.deepEqual(planQuestions(50, {A:[]}, []).planned, [25,15,10]);
  const result = planQuestions(1, {A:[0], B:[]}, [1]);
  assert.deepEqual(result.rows[1].planned, [0,0,0]); // les niveaux intermédiaires sont à égalité
  const balanced = planQuestions(1, {A:[0,1,2], B:[]}, [1,3,5]);
  assert.deepEqual(balanced.rows[1].planned, [1,0,0]);
});

test('Plafonds respectés, même avec une difficulté déjà en excédent', () => {
  const ids = Array.from({length:101}, (_,i) => i);
  const plan = planQuestions(500, {A:ids}, ids.map(() => 2));
  assert.deepEqual(plan.planned, [0,0,0]);
  assert.equal(plan.remaining, 0);
});

test('Catalogue actif, simulation reproductible et plafonnée', () => {
  const plan = planQuestions();
  assert.deepEqual(plan, planQuestions());
  assert.equal(plan.planned.reduce((a,b) => a+b), Math.min(50, plan.missing));
  for (const row of planQuestions(10000).rows) {
    assert.equal(row.planned.concat(row.active).reduce((a,b)=>a+b),100);
    row.planned.forEach((n,i)=>assert.ok(n<=row.missing[i]));
  }
  assert.deepEqual(planQuestions(0).planned, [0,0,0]);
});

test('Refus des tailles, niveaux et identifiants invalides', () => {
  for (const size of [-1, 0.1, NaN, Infinity]) assert.throws(() => planQuestions(size), RangeError);
  assert.throws(() => planQuestions(1, {A:[0], B:[0]}, [1]));
  assert.throws(() => planQuestions(1, {A:[0]}, [6]));
});

test('Dix catégories vides donnent exactement mille places disponibles', () => {
  const categories=Object.fromEntries(Array.from({length:10},(_,i)=>[i,[]]));
  const plan=planQuestions(2000,categories,[]);
  assert.deepEqual(plan.planned,[500,300,200]);
  assert.equal(plan.missing,1000);
  assert.equal(plan.remaining,0);
  for(const row of plan.rows)assert.deepEqual(row.planned,[50,30,20]);
});

test('Le dernier lot raccourcit même si une difficulté est surreprésentée', () => {
  const ids=Array.from({length:99},(_,i)=>i);
  const plan=planQuestions(50,{A:ids},ids.map(()=>1));
  assert.equal(plan.missing,1);
  assert.deepEqual(plan.planned,[0,1,0]);
  assert.equal(plan.remaining,0);
});

test('Une onzième rubrique exige une décision avant tout élargissement', () => {
  const categories = Object.fromEntries(Array.from({length:11}, (_,i)=>[i,[]]));
  assert.throws(() => planQuestions(1200,categories,[]), /10 catégories/);
});

test('Les excédents historiques comptent dans le plafond de mille actives', () => {
  const categories = Object.fromEntries(Array.from({length:10}, (_,i)=>
    [i,Array.from({length:i===0 ? 101 : i===9 ? 98 : 100}, (_,j)=>i*101+j)]));
  const levels = Array(1010).fill(1);
  const last = planQuestions(50,categories,levels);
  assert.equal(last.missing,1);
  assert.equal(last.remaining,0);
  assert.deepEqual(last.planned,[0,1,0]);
  categories[9].push(1007);
  assert.deepEqual(planQuestions(50,categories,levels).planned,[0,0,0]);
});
