import test from 'node:test';
import assert from 'node:assert/strict';
import {startRound,publicRound,playerRound,tickRound,finishClue} from './comptoir.mjs';

const players=Array.from({length:8},(_,i)=>({uid:'private-'+i,name:'Table '+i}));
const pair=['Karaoké','Blind test'];
const start=opts=>startRound(players,pair,1000,opts);

test('huit places, deux mots distincts, un inconnu sans mot',()=>{
  const r=start({tipsy:2});
  const cards=r.seats.map(p=>p.card);
  const roles=['Pilier de bar','Client bourré','Inconnu du comptoir'];
  assert.deepEqual(roles.map(role=>cards.filter(c=>c.role===role).length),[5,2,1]);
  assert.equal(cards.filter(c=>c.word===null).length,1);
  assert.equal(cards.find(c=>c.role===roles[2]).word,null);
  for(const role of roles)assert.equal(new Set(cards.filter(c=>c.role===role).map(c=>c.word)).size,1);
  assert.deepEqual(new Set(cards.map(c=>c.word)),new Set([...pair,null]));
});

test('la TV ne reçoit que les données publiques et chaque téléphone son propre mot',()=>{
  const r=start();
  const view=publicRound(r);
  assert.deepEqual(view,{phase:'indices',names:r.seats.map(p=>p.name),speaker:0,deadline:31000});
  r.seats.forEach(({uid,card},seat)=>assert.deepEqual(playerRound(r,uid),{...view,seat,word:card.word}));
  assert.throws(()=>playerRound(r,'visiteur'));
});

test('30 secondes par défaut, pas de saut de joueur si le serveur est en retard',()=>{
  const r=start();
  assert.equal(tickRound(r,30999),r);
  assert.equal(tickRound(r,31000).turn,1);
  const late=tickRound(r,91000);
  assert.equal(late.turn,1);
  assert.equal(publicRound(late).deadline,121000);
  assert.throws(()=>finishClue(late,r.seats[0].uid,0,91001));
});

test('durée libre, passage manuel et fin des indices sans télévision',()=>{
  let r=start({seconds:null});
  assert.equal(tickRound(r,999999),r);
  assert.throws(()=>finishClue(r,r.seats[1].uid,0,1100));
  for(let i=0;i<8;i++)r=finishClue(r,r.seats[i].uid,i,1100+i);
  assert.equal(r.phase,'vote');
  assert.equal(publicRound(r).speaker,null);
  assert.equal(publicRound(r).deadline,null);
  assert.throws(()=>finishClue(r,r.seats[0].uid,8,2000));
});

test('deux groupes indépendants et durées configurables',()=>{
  for(const seconds of [15,30,45,60]){
    const a=start({seconds}), b=start({seconds});
    assert.equal(tickRound(a,1000+seconds*1000).turn,1);
    assert.equal(b.turn,0);
    assert.notEqual(a.seats,b.seats);
  }
});

test('refus des doublons, des réglages invalides et du délai de cinq secondes',()=>{
  assert.throws(()=>startRound([...players,players[0]],pair,0));
  assert.throws(()=>startRound(players,['Café','cafe'],0));
  assert.throws(()=>start({tipsy:4}));
  assert.throws(()=>start({seconds:5}));
});
