import test from 'node:test';
import assert from 'node:assert/strict';
import {RoomStore} from './room-store.mjs';
import {comptoirRooms} from './comptoir-rooms.mjs';

const config={access:{ownerUid:'a',venueId:'alpha'},choosePair:()=>['Karaoké','Blind test']};
test('salon privé distant et table locale indépendante, du code au verdict',()=>{
  let t=1000;
  const store=new RoomStore();
  const api=comptoirRooms({...config,store,clock:()=>t});
  const {code}=api.create('a','Alice');
  const local=api.create('x','Xavier',true);
  assert.notEqual(local.code,code);
  assert.equal(local.state.remote,false);
  assert.throws(()=>api.act(local.code,'b',{type:'join',name:'Bob',onsite:true}));
  const users=['a','b','c','d'];
  for(const uid of users.slice(1))api.act(code,uid,{type:'join',name:uid});
  assert.throws(()=>api.create('b','Alice'));
  assert.throws(()=>api.act(code,'b',{type:'start'}));
  api.act(code,'a',{type:'start'});
  assert.throws(()=>api.read(code,'x',true));
  assert.equal(users.filter(uid=>api.read(code,uid).word===null).length,1);
  const ordered=users.slice().sort((x,y)=>api.read(code,x).seat-api.read(code,y).seat);
  t+=30000;
  api.tick(code);
  for(let turn=1;turn<4;turn++)api.act(code,ordered[turn],{type:'clue',turn});
  assert.equal(api.read(code,'b').phase,'vote');
  api.act(code,ordered[0],{type:'vote',ballot:1,target:1});
  const restored=comptoirRooms({...config,store:new RoomStore(store.snapshot()),clock:()=>t});
  assert.ok(restored.read(code,ordered[0]).hasVoted);
  assert.throws(()=>restored.act(code,ordered[0],{type:'vote',ballot:1,target:2}));
  for(const uid of ordered.slice(1))restored.act(code,uid,{type:'vote',ballot:1,target:0});
  assert.equal(restored.read(code,'a').eliminated,0);
  assert.equal(restored.read(local.code,'x',true).phase,'lobby');
  assert.throws(()=>restored.act(code,'a',{type:'vote',ballot:1,target:2}));
});

test('la télévision ne reçoit ni les cartes ni les votes individuels',()=>{
  const api=comptoirRooms({...config,store:new RoomStore()});
  const {code}=api.create('a','Alice');
  for(const uid of ['b','c','d'])api.act(code,uid,{type:'join',name:uid});
  api.act(code,'a',{type:'start'});
  const view=api.display(code);
  assert.deepEqual(Object.keys(view).sort(),['deadline','names','phase','speaker']);
  assert.throws(()=>api.act(code,'b',{type:'vote',ballot:1,target:0}));
});
