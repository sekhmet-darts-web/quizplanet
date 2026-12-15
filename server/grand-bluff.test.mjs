import test from 'node:test';
import assert from 'node:assert/strict';
import {startBluff,tellStory,guessBluff,publicBluff,playerBluff} from './grand-bluff.mjs';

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
