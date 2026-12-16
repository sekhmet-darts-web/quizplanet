import test from 'node:test';
import assert from 'node:assert/strict';
import {redFlag,talents,quirks} from './red-flag.mjs';

test('Red Flag — au moins 2 500 combinaisons de traits distincts',()=>{
  assert.ok(talents.length>=50 && quirks.length>=50);
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  const traits=[...talents,...quirks].map(normalize);
  assert.ok(traits.every(Boolean));
  assert.equal(new Set(traits).size,traits.length);
  const portraits=talents.flatMap(t=>quirks.map(q=>normalize('Cette personne '+t+', mais '+q+'.')));
  assert.equal(new Set(portraits).size,talents.length*quirks.length);
});

const players=['A','B','C','D'].map(name=>({name:'joueur-'+name,uid:'private-'+name}));
const vote=(game,i,index,round=1)=>game.act(players[i].uid,{type:'vote',round,index});

test('Red Flag — votes privés, reprise et isolement des tables',()=>{
  const a=redFlag(players), b=redFlag(players);
  assert.throws(()=>redFlag(players.slice(0,2)));
  assert.throws(()=>redFlag([...players,players[0]]));
  assert.throws(()=>a.phone('intrus'));
  assert.throws(()=>a.act('intrus',{type:'vote',round:1,index:1}));
  for(const x of [true,'1',null,-1,2])assert.throws(()=>vote(a,0,x));
  vote(a,0,1);
  assert.ok(a.phone(players[0].uid).sent);
  assert.equal(a.phone(players[1].uid).sent,false);
  assert.throws(()=>vote(a,0,0));
  assert.equal(b.display().received,0);
  assert.equal(a.display().received,1);
  assert.doesNotMatch(JSON.stringify(a.display()),/private-|joueur-|"(?:sent|totals|flags)":/);
});

test('Red Flag — cinq portraits distincts, bilan collectif et fin immuable',()=>{
  const game=redFlag(players);
  for(let round=1;round<=5;round++){
    for(let i=0;i<4;i++)vote(game,i,Number(i<round-1),round);
    if(round<5){
      const next={type:'suite',round};
      assert.throws(()=>game.act(players[1].uid,next));
      game.act(players[0].uid,next);
      assert.throws(()=>vote(game,0,1,round));
    }
  }
  const end=game.display();
  assert.equal(end.phase,'fin');
  assert.equal(end.deadline,null);
  assert.equal(new Set(end.results.map(r=>r.portrait)).size,5);
  assert.deepEqual(end.results.map(r=>r.verdict),['ça passe','ça passe','partagés','red flag','red flag']);
  assert.deepEqual(end.results[2].totals,[2,2]);
  assert.throws(()=>vote(game,0,1,5));
  end.results[0].totals[0]=-1;
  assert.equal(game.display().results[0].totals[0],4);
});

test('Red Flag — échéances, abstentions, quorum et hôte absent',()=>{
  let t=0;
  const game=redFlag(players,{clock:()=>t});
  vote(game,1,0);vote(game,2,1);
  t=30000;
  assert.throws(()=>vote(game,3,1));
  assert.equal(game.display().result.verdict,'sans verdict');
  assert.ok(!('totals' in game.display().result));
  t=38000;
  game.tick();
  for(let i=1;i<=3;i++)vote(game,i,Number(i>1),2);
  t=70000;
  game.tick();
  assert.deepEqual(game.display().result.totals,[1,2]);
  assert.equal(game.display().deadline,78000);
});
