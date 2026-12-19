import test from 'node:test';
import assert from 'node:assert/strict';
import {redFlag,talents,quirks} from './red-flag.mjs';

test('Red Flag — au moins 18 769 combinaisons de traits distincts',()=>{
  assert.ok(talents.length>=137 && quirks.length>=137);
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  for(const trait of [...talents,...quirks]){
    assert.equal(trait.trim(),trait);
    assert.ok(trait.length<=90,trait);
    assert.doesNotMatch(trait,/[.!?]$/u);
  }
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

test('Red Flag — bilan individuel privé, sans abstentions, égalités ni votes sans quorum',()=>{
  let t=0;
  const game=redFlag(players,{clock:()=>t});
  const phone=i=>game.phone(players[i].uid);
  const rounds=[[0,0,1],[1,1,1,0],[1,0,0,1],[0,0],[]];
  for(const [i,ballots] of rounds.entries()){
    assert.equal(phone(0).personalResult,undefined);
    ballots.forEach((choice,j)=>vote(game,j,choice,i+1));
    if(game.display().phase==='vote')t+=30000;
    game.tick();
    if(i<4){
      assert.equal(phone(0).personalResult,undefined);
      game.act(players[0].uid,{type:'suite',round:i+1});
    }
  }
  assert.equal(game.display().phase,'fin');
  assert.equal(game.display().personalResult,undefined);
  assert.deepEqual(players.map((_,i)=>phone(i).personalResult),[
    {agreed:2,eligible:2},{agreed:2,eligible:2},{agreed:1,eligible:2},{agreed:0,eligible:1}
  ]);
  const view=phone(0);
  view.personalResult.agreed=0;
  assert.equal(phone(0).personalResult.agreed,2);
  delete view.personalResult;
  assert.deepEqual(view,game.display());
  assert.throws(()=>game.phone('intrus'));
});

test('Red Flag — aucune comparaison pour un joueur qui ne vote jamais',()=>{
  let t=0;
  const game=redFlag(players,{clock:()=>t});
  for(let round=1;round<=5;round++){
    for(let i=1;i<=3;i++)vote(game,i,0,round);
    t+=30000;
    game.tick();
    t+=8000;
    game.tick();
  }
  assert.deepEqual(game.phone(players[0].uid).personalResult,{agreed:0,eligible:0});
  assert.deepEqual(game.phone(players[1].uid).personalResult,{agreed:5,eligible:5});
});

test('Red Flag — deux tables, mêmes identifiants, reprise et bilans opposés sur cinq manches',()=>{
  let t=0;
  const a=redFlag(players,{clock:()=>t});
  const b=redFlag(players,{clock:()=>t});
  const host=players[0].uid;
  for(let round=1;round<=5;round++){
    vote(a,0,0,round);
    vote(b,1,1,round);
    // Le même téléphone a déjà voté sur A et doit encore voter sur B.
    for(const [table,sent] of [[a,true],[b,false]]){
      const tv=table.display();
      assert.deepEqual(tv,{round,phase:'vote',deadline:t+30000,portrait:tv.portrait,
        options:['Ça passe','Red flag'],received:1});
      assert.deepEqual(table.phone(host),{...tv,sent});
    }
    assert.throws(()=>vote(a,0,1,round),/Vote refusé/);
    vote(b,0,0,round);
    for(const i of [1,2,3])vote(a,i,0,round);
    assert.deepEqual(a.display().result.totals,[4,0]);
    assert.equal(b.display().received,2);
    assert.equal(b.phone(host).sent,true);
    vote(b,2,1,round);
    t+=29999;
    vote(b,3,1,round);
    assert.deepEqual(b.display().result.totals,[1,3]);
    if(round<5){
      a.tick();
      assert.equal(a.display().round,round+1);
      assert.equal(b.display().phase,'verdict');
      b.act(host,{type:'suite',round});
    }
  }
  for(const [table,verdict,agreed] of [[a,'ça passe',5],[b,'red flag',0]]){
    const tv=table.display();
    assert.equal(tv.phase,'fin');
    assert.deepEqual(tv.results.map(r=>r.verdict),Array(5).fill(verdict));
    assert.doesNotMatch(JSON.stringify(tv),/private-|joueur-|personalResult|"sent"/);
    assert.deepEqual(table.phone(host),{...tv,personalResult:{agreed,eligible:5}});
  }
});
