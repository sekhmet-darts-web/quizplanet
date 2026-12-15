import test from 'node:test';
import assert from 'node:assert/strict';
import {inspirations,grandBluff,startBluff,tellStory,guessBluff,publicBluff,playerBluff} from './grand-bluff.mjs';

const roster=['Alex','Lou','Cam','Sam'].map((name,i)=>({name,uid:'private'+i}));
const story='J’ai fini un karaoké avec le micro éteint.';
const start=()=>startBluff(roster,1);
const vote=(answer=false)=>tellStory(start(),'private1',story,answer);

test('table, narrateur et appartenance contrôlés',()=>{
  assert.throws(()=>startBluff(roster.slice(0,2)));
  assert.throws(()=>startBluff(roster,4));
  assert.throws(()=>startBluff([...roster,roster[0]]));
  assert.throws(()=>playerBluff(start(),'absent'));
  assert.throws(()=>tellStory(start(),'private0',story,false));
  assert.throws(()=>tellStory(start(),'private1','  ',false));
  assert.throws(()=>tellStory(start(),'private1',story,'false'));
  assert.throws(()=>tellStory(vote(),'private1',story,true));
});

test('mêmes vues publiques et privées quel que soit le secret avant le verdict',()=>{
  const a=guessBluff(vote(),'private0',false);
  const b=guessBluff(vote(true),'private0',true);
  assert.deepEqual(publicBluff(a),{phase:'vote',names:['Alex','Lou','Cam','Sam'],narrator:1,story,received:1});
  assert.deepEqual(publicBluff(a),publicBluff(b));
  for(const {uid} of roster){
    assert.deepEqual(playerBluff(a,uid),playerBluff(b,uid));
    assert.ok(!JSON.stringify(playerBluff(a,uid)).includes('private'));
  }
  assert.equal(playerBluff(structuredClone(a),'private0').hasVoted,true);
  assert.equal(playerBluff(a,'private3').hasVoted,false);
});

test('vote unique sans auto-vote, ni vote anticipé ou extérieur',()=>{
  const state=vote();
  assert.throws(()=>guessBluff(start(),'private0',true));
  assert.throws(()=>guessBluff(state,'private1',true));
  assert.throws(()=>guessBluff(state,'absent',true));
  assert.throws(()=>guessBluff(state,'private2',0));
  const next=guessBluff(state,'private2',false);
  assert.throws(()=>guessBluff(next,'private2',true));
  assert.equal(publicBluff(state).received,0);
});

for(const truth of [false,true])test('révélation, points privés et ordre sans influence, vérité '+truth,()=>{
  const play=order=>order.reduce((round,i)=>guessBluff(round,'private'+i,i===2?truth:!truth),vote(truth));
  const final=play([2,0,3]);
  assert.deepEqual(final,play([3,0,2]));
  assert.equal('votes' in final,false);
  assert.deepEqual(publicBluff(final),{phase:'reveal',names:['Alex','Lou','Cam','Sam'],narrator:1,story,trueStory:truth,fooled:2});
  assert.deepEqual(roster.map(p=>playerBluff(final,p.uid).points),[0,2,1,0]);
  assert.throws(()=>guessBluff(final,'private0',true));
});

test('partie complète, un tour chacun, cumul privé et victoire unique',()=>{
  const game=grandBluff(roster);
  for(let round=1;round<=roster.length;round++){
    const narrator=round-1;
    const before=game.display();
    assert.equal(before.narrator,narrator);
    assert.equal(before.round,round);
    assert.equal(before.phase,'story');
    assert.ok(!('story' in before));
    game.act(roster[narrator].uid,{type:'story',round,story,trueStory:true});
    for(const [i,p] of roster.entries()){
      if(i===narrator)continue;
      game.act(p.uid,{type:'vote',round,guess:i===0});
      assert.throws(()=>game.act(p.uid,{type:'vote',round,guess:false}));
    }
    const result=game.display();
    assert.doesNotMatch(JSON.stringify(result),/private|"(?:score|points|votes|guess)":/);
    assert.equal(result.trueStory,true);
    if(round<roster.length){
      assert.equal(result.phase,'reveal');
      assert.equal(game.phone('private0').canAdvance,true);
      assert.equal(game.phone('private1').canAdvance,false);
      assert.throws(()=>game.act('private1',{type:'suite',round}));
      game.act('private0',{type:'suite',round});
    }
  }
  const end=game.display();
  assert.equal(end.phase,'fin');
  assert.deepEqual(end.winners,['Alex']);
  assert.deepEqual(roster.map(p=>game.phone(p.uid).score),[6,2,2,2]);
  assert.throws(()=>game.act('private0',{type:'suite',round:4}));
  assert.deepEqual(game.display(),end);
});

test('tables isolées, commandes périmées, récupération du téléphone et ex æquo',()=>{
  const game=grandBluff(roster.slice(0,3)),other=grandBluff(roster.slice(0,3));
  assert.throws(()=>game.phone('intrus'));
  assert.throws(()=>game.act('private0',{type:'story',story,trueStory:false}));
  for(let round=1;round<=3;round++){
    const narrator='private'+(round-1);
    game.act(narrator,{type:'story',round,story,trueStory:false});
    assert.throws(()=>game.act('private0',{type:'suite',round}));
    for(const {uid} of roster.slice(0,3)){
      if(uid===narrator)continue;
      assert.throws(()=>game.act(uid,{type:'vote',round:round-1,guess:true}));
      assert.equal(game.phone(uid).hasVoted,false);
      game.act(uid,{type:'vote',round,guess:false});
      if(game.display().phase==='vote'){
        assert.equal(game.phone(uid).hasVoted,true);
        assert.equal('trueStory' in game.display(),false);
      }
    }
    if(round<3)game.act('private0',{type:'suite',round});
  }
  assert.deepEqual(game.display().winners,['Alex','Lou','Cam']);
  assert.equal(other.display().round,1);
  assert.equal(other.display().phase,'story');
  assert.equal(other.phone('private0').score,0);
});

test('trente amorces courtes et distinctes pour le téléphone',()=>{
  assert.equal(inspirations.length,30);
  const normalized=inspirations.map(line=>line.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,''));
  assert.equal(new Set(normalized).size,inspirations.length);
  for(const line of inspirations)assert.ok(line.trim()&&line.length<=90);
});

test('dix idées privées distinctes, stables à la reconnexion, libres de toute obligation',()=>{
  const table=Array.from({length:10},(_,i)=>({uid:'uid'+i,name:'Nom'+i}));
  const game=grandBluff(table);
  const seen=new Set();
  for(const [i,{uid}] of table.entries()){
    const round=i+1;
    const idea=game.phone(uid).inspiration;
    assert.ok(inspirations.includes(idea));
    assert.equal(game.phone(uid).inspiration,idea);
    seen.add(idea);
    assert.ok(!('inspiration' in game.display()));
    for(const other of table)if(other.uid!==uid)
      assert.ok(!('inspiration' in game.phone(other.uid)));
    game.act(uid,{type:'story',story,trueStory:true,round});
    assert.equal(game.display().story,story);
    assert.ok(!('inspiration' in game.phone(uid)));
    for(const other of table)if(other.uid!==uid)
      game.act(other.uid,{type:'vote',round,guess:false});
    if(round<table.length)game.act(table[0].uid,{type:'suite',round});
  }
  assert.equal(seen.size,10);
  assert.equal(game.display().phase,'fin');
});

test('bilan privé du Bluff, détail des gains et classement partagé uniquement en fin de partie',()=>{
  const game=grandBluff(roster);
  for(let round=1;round<=roster.length;round++){
    game.act(roster[round-1].uid,{type:'story',round,story,trueStory:true});
    for(const [i,p] of roster.entries()){
      if(i===round-1)continue;
      assert.equal(game.phone(p.uid).personalResult,undefined);
      game.act(p.uid,{type:'vote',round,guess:i===0});
    }
    if(round<roster.length){
      assert.equal(game.phone('private1').personalResult,undefined);
      game.act('private0',{type:'suite',round});
    }
  }
  assert.equal(game.display().personalResult,undefined);
  assert.deepEqual(game.phone('private0').personalResult,{rank:1,tied:false,correct:3,fooled:3});
  const result=game.phone('private1').personalResult;
  assert.deepEqual(result,{rank:2,tied:true,correct:0,fooled:2});
  result.rank=42;
  assert.equal(game.phone('private1').personalResult.rank,2);
});
