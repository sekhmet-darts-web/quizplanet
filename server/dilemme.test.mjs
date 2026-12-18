import test from 'node:test';
import assert from 'node:assert/strict';
import {dilemme,dilemmes} from './dilemme.mjs';

const players=Array.from('ABCD',name=>({uid:'secret'+name,name}));
const vote=(index,guess,round=1)=>({type:'vote',round,index,guess});
test('Dilemmes variés et cinq manches distinctes, pronostic indépendant du choix, ex æquo',()=>{
  assert.ok(dilemmes.length>=100);
  assert.ok(dilemmes.every(pair=>pair.length===2));
  const options=dilemmes.flat();
  assert.ok(options.every(s=>s.trim()===s&&s.length>0&&s.length<=80));
  const keys=options.map(s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,''));
  assert.equal(new Set(keys).size,dilemmes.length*2);
  const a=dilemme(players.slice(0,3)),seen=new Set();
  for(let round=1;round<=5;round++){
    assert.ok(!('scores' in a.phone('secretB')));
    seen.add(a.display().options.slice().sort().join('|'));
    a.act('secretA',vote(0,true,round));
    a.act('secretB',vote(1,false,round));
    a.act('secretC',vote(1,true,round));
    assert.deepEqual(a.display().result,{totals:[1,2],majority:1});
    assert.equal(a.phone('secretA').score,round);
    assert.equal(a.phone('secretB').score,0);
    if(round<5){
      assert.ok(!('scores' in a.phone('secretC')));
      const next={type:'suite',round};
      assert.throws(()=>a.act('secretC',next));
      a.act('secretA',next);
      assert.throws(()=>a.act('secretB',vote(1,true,round)));
    }
  }
  assert.equal(seen.size,5);
  assert.deepEqual(a.display().winners,['A','C']);
  assert.equal(a.display().phase,'fin');
  assert.ok(!('scores' in a.display()));
  const final=a.phone('secretB');
  assert.deepEqual(final.scores,[5,0,5]);
  assert.doesNotMatch(JSON.stringify(final),/secret|"(?:votes|guess|index|uid)":/);
  final.scores.fill(9);
  assert.deepEqual(a.phone('secretA').scores,[5,0,5]);
  assert.throws(()=>a.act('secretA',{type:'suite',round:5}));
});

test('réponses et pronostics secrets, contrôle des sièges, reprise et isolement',()=>{
  assert.throws(()=>dilemme(players.slice(0,2)));
  assert.throws(()=>dilemme([...players,players[0]]));
  const a=dilemme(players),b=dilemme(players);
  assert.throws(()=>a.phone('intrus'));
  assert.throws(()=>a.act('intrus',vote(1,true)));
  assert.throws(()=>a.act('secretA',vote('1',true)));
  assert.throws(()=>a.act('secretA',vote(1,1)));
  a.act('secretA',vote(1,true));
  assert.equal(a.phone('secretA').sent,true);
  assert.equal(a.phone('secretB').sent,false);
  assert.equal(b.display().received,0);
  assert.throws(()=>a.act('secretA',vote(0,false)));
  assert.doesNotMatch(JSON.stringify(a.display()),/secret|"(?:guess|index|score|totals|sent)":/);
  const old=a.display();
  old.options.fill('altéré');
  assert.notDeepEqual(a.display().options,old.options);
});

test('partage des voix sans point et délai de verdict sans hôte',()=>{
  let t=1000;
  const a=dilemme(players,{clock:()=>t});
  players.forEach(({uid},i)=>a.act(uid,vote(i%2,i<2)));
  assert.equal(a.display().result.majority,null);
  for(const {uid} of players)assert.equal(a.phone(uid).score,0);
  t+=8000;
  a.tick();
  assert.equal(a.display().round,2);
  assert.equal(a.display().deadline,t+30000);
});

test('trois suffrages suffisent, aucun point pour les absents et aucun résultat sous le seuil',()=>{
  let t=0;
  const a=dilemme(players,{clock:()=>t});
  for(const {uid} of players.slice(1))a.act(uid,vote(0,false));
  t=30000;
  assert.throws(()=>a.act('secretA',vote(1,false)));
  assert.equal(a.phone('secretA').score,0);
  assert.equal(a.phone('secretB').score,1);
  assert.deepEqual(a.display().result,{totals:[3,0],majority:0});
  t+=8000;a.tick();
  a.act('secretC',vote(1,true,2));
  t+=30000;a.tick();
  assert.deepEqual(a.display().result,{skipped:true});
  assert.equal(a.phone('secretC').score,1);
});

test('Bilan final uniquement, agrégats isolés sans bulletin ni total sous le quorum',()=>{
  let t=0;
  const game=dilemme(players,{clock:()=>t});
  const rounds=[[0,0,1,1],[1,1,1],[0,0],[0,0,0,1],[]];
  const expected=[];
  for(const [i,choices] of rounds.entries()){
    const round=i+1,options=game.display().options;
    assert.equal(game.phone('secretA').history,undefined);
    choices.forEach((index,j)=>game.act(players[j].uid,vote(index,j===1,round)));
    if(choices.length<4){t+=30000;game.tick();}
    expected.push({round,options,...game.display().result});
    if(round<5){
      assert.equal(game.display().history,undefined);
      t+=8000;game.tick();
    }
  }
  const {history}=game.display();
  assert.deepEqual(history,expected);
  assert.equal(history[0].majority,null);
  assert.equal(history[1].majority,1);
  assert.equal(history[3].majority,0);
  for(const i of [2,4])assert.deepEqual(Object.keys(history[i]).sort(),['options','round','skipped']);
  assert.doesNotMatch(JSON.stringify(history),/secret|"(?:uid|sent|guess|index|votes|score|scores)":/);
  history[0].totals.fill(0);
  history[1].options.fill('altéré');
  assert.deepEqual(game.phone('secretB').history,expected);
});

test('Pronostics personnels à la fin, sans égalités, absences ou manches sans quorum au dénominateur',()=>{
  let t=0;
  const game=dilemme(players,{clock:()=>t});
  const ballots=[[0,0,1,1],[1,1,1],[0,0],[0,0,1],[]];
  for(const [i,choices] of ballots.entries()){
    assert.ok(!('personalResult' in game.phone('secretB')));
    choices.forEach((index,j)=>game.act(players[j].uid,vote(index,j===1||i===3,i+1)));
    if(choices.length<players.length){t+=30000;game.tick();}
    assert.ok(!('personalResult' in game.display()));
    if(i<4){
      assert.ok(!('personalResult' in game.phone('secretB')));
      t+=8000;game.tick();
    }
  }
  const expected={correct:1,played:2,ties:1,skipped:2,missed:0};
  const result=game.phone('secretB').personalResult;
  assert.deepEqual(result,expected);
  assert.deepEqual(game.phone('secretA').personalResult,{...expected,correct:0});
  assert.deepEqual(game.phone('secretD').personalResult,{...expected,correct:0,played:0,missed:2});
  result.played=99;
  assert.deepEqual(game.phone('secretB').personalResult,expected);
  assert.throws(()=>game.phone('intrus'));
});
