import test from 'node:test';
import assert from 'node:assert/strict';
import {quiDeNous,questions} from './qui-de-nous.mjs';
const players=['Anna','Bob','Caro','Dan'].map((name,i)=>({name,uid:'private'+i}));
function fixture(n=4){
  let t=0;
  const game=quiDeNous(players.slice(0,n),{clock:()=>t});
  const vote=(i,index,round=1)=>game.act(players[i].uid,{type:'vote',round,index});
  const pass=ms=>{t+=ms;game.tick();};
  return {...game,vote,pass};
}

test('Qui de nous — vote privé, reprise et isolement',()=>{
  const a=fixture(),b=fixture();
  assert.throws(()=>a.phone('intrus'));
  for(const index of [0,4,-1,1.5,'1',null])assert.throws(()=>a.vote(0,index));
  a.vote(0,1);
  assert.throws(()=>a.vote(0,2));
  assert.equal(b.display().received,0);
  assert.equal(a.phone('private0').sent,true);
  assert.equal(a.phone('private1').sent,false);
  const v=a.display();
  assert.doesNotMatch(JSON.stringify(v),/private|"(?:seat|sent|totals|ballots)":/);
  v.names[0]='X';
  assert.equal(a.display().names[0],'Anna');
  a.vote(1,0);a.vote(2,0);a.vote(3,0);
  assert.deepEqual(a.display().totals,[3,1,0,0]);
  assert.throws(()=>a.act('private1',{type:'suite',round:1}));
  a.act('private0',{type:'suite',round:1});
  assert.throws(()=>a.vote(0,1,1));
});

test('Qui de nous — moins de trois bulletins, aucun résultat ni point',()=>{
  const a=fixture();
  a.vote(0,1);a.vote(1,2);
  a.pass(30000);
  assert.equal(a.display().skipped,true);
  assert.equal(a.display().totals,undefined);
  assert.throws(()=>a.vote(2,0));
  a.pass(8000);
  assert.equal(a.display().round,2);
  a.vote(0,1,2);a.vote(2,0,2);a.vote(3,0,2);
  a.pass(30000);
  assert.deepEqual(a.display().scores,[2,1,0,0]);
});

test('Qui de nous — cinq questions distinctes, ex æquo et aucun bonus de vitesse',()=>{
  assert.ok(questions.length>=30);
  assert.equal(new Set(questions.map(q=>q.trim().normalize().toLowerCase())).size,questions.length);
  const a=fixture(3),seen=new Set();
  for(let round=1;round<=5;round++){
    seen.add(a.display().question);
    a.vote(0,1,round);
    a.pass(29999);
    a.vote(1,2,round);a.vote(2,0,round);
    a.pass(8000);
  }
  assert.equal(seen.size,5);
  assert.equal(a.display().phase,'fin');
  assert.deepEqual(a.display().scores,[5,5,5]);
  assert.deepEqual(a.display().winners,['Anna','Bob','Caro']);
  assert.throws(()=>a.vote(0,1,5));
});

test('Qui de nous — table invalide et partie abandonnée',()=>{
  assert.throws(()=>quiDeNous(players.slice(0,2)));
  assert.throws(()=>quiDeNous([...players,players[0]]));
  const a=fixture();
  for(let i=0;i<5;i++){a.pass(30000);a.pass(8000);}
  assert.deepEqual(a.display().winners,[]);
});
