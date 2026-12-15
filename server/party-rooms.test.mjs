import test from 'node:test';
import assert from 'node:assert/strict';
import {partyRooms} from './party-rooms.mjs';

const access={ownerUid:'boss',venueId:'alpha'};
test('deux jeux simultanés, accès distant limité à la table du propriétaire et reprise privée',()=>{
  const api=partyRooms({access});
  const a=api.create('boss','a-cote','Alice').code;
  const b=api.create('2','grand-bluff','Bob',true).code;
  assert.notEqual(a,b);
  const read={type:'liveState'};
  for(const uid of ['1','3']){
    const join={type:'join',name:'J'+uid,onsite:true};
    api.act(a,uid,join);
    assert.throws(()=>api.act(b,uid,join));
    api.act(b,uid,join,true);
  }
  assert.throws(()=>api.act(a,'1',{type:'start'}));
  const first=api.act(a,'boss',{type:'start'});
  assert.equal(first.hand.length,5);
  assert.deepEqual(api.act(a,'boss',read).hand,first.hand);
  assert.equal(api.act(b,'2',{type:'start'},true).narrator,0);
  assert.throws(()=>api.act(b,'boss',read,true));
  assert.throws(()=>api.act(b,'1',read));
  api.act(a,'1',{type:'choix',round:1,index:0});
  assert.equal(api.act(a,'1',read).sent,true);
  assert.equal(api.act(a,'3',read).sent,false);
  api.act(b,'2',{type:'story',story:'Je chante sous la pluie',trueStory:false,round:1},true);
  assert.equal(api.act(b,'1',read,true).phase,'vote');
  assert.equal(api.display(a).phase,'choix');
  for(const code of [a,b])assert.doesNotMatch(JSON.stringify(api.display(code)),/boss|"(?:trueStory|hand|uid|votes|inspiration|ballots|guess)":/);
});

test('salon privé fermé avant démarrage à quinze minutes, aucune inscription hors zone',()=>{
  let t=0;
  const api=partyRooms({access,clock:()=>t});
  assert.throws(()=>api.create('user','grand-bluff','A'));
  const {code}=api.create('boss','grand-bluff','A');
  assert.throws(()=>api.act(code,'b',{type:'join',name:'a'}));
  assert.throws(()=>api.act(code,'boss',{type:'start'}));
  assert.equal(api.display(code).phase,'lobby');
  t+=900000;
  assert.throws(()=>api.act(code,'b',{type:'join',name:'B'}));
  assert.ok(api.create('boss','a-cote','A').code);
});

test('partie complète de cartes, nouvelle table et expiration du résultat',()=>{
  let now=0;
  const api=partyRooms({access,clock:()=>now});
  const {code}=api.create('boss','a-cote','A');
  const users=['boss','b','c'];
  for(const name of users.slice(1))api.act(code,name,{type:'join',name});
  api.act(code,'boss',{type:'start'});
  for(let round=1;round<=5;round++){
    for(const uid of users)api.act(code,uid,{type:'choix',round,index:0});
    for(const uid of users){
      const {own}=api.act(code,uid,{type:'liveState'});
      api.act(code,uid,{type:'vote',round,index:(own+1)%3});
    }
    if(round<5)api.act(code,'boss',{type:'suite',round});
  }
  assert.equal(api.display(code).phase,'fin');
  assert.ok(api.create('boss','grand-bluff','A').code);
  now+=86400000;
  api.sweep();
  assert.throws(()=>api.display(code));
});
