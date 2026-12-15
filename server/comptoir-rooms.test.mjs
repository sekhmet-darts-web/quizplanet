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
  assert.deepEqual(Object.keys(view).sort(),['deadline','names','out','phase','roundNumber','speaker']);
  assert.throws(()=>api.act(code,'b',{type:'vote',ballot:1,target:0}));
});

function fixture(){
  let now=1000;
  const store=new RoomStore();
  const api=comptoirRooms({...config,store,clock:()=>now});
  const {code}=api.create('a','Alice');
  for(const uid of ['b','c','d'])api.act(code,uid,{type:'join',name:uid});
  api.act(code,'a',{type:'start'});
  const round=()=>store.read(code).game.round;
  const view=()=>api.display(code);
  const elapse=ms=>{now+=ms;api.tick(code);};
  function verdict(role){
    const {seats}=round();
    const {roundNumber}=view();
    for(const [turn,p] of seats.entries())
      api.act(code,p.uid,{type:'clue',turn,roundNumber});
    const index=seats.findIndex(p=>p.card.role===role);
    if(role)assert.notEqual(index,-1);
    for(let ballot=1;ballot<=(role?1:2);ballot++){
      for(const [i,p] of seats.entries()){
        const target=!role||i===index?(i+1)%seats.length:index;
        api.act(code,p.uid,{type:'vote',ballot,target,roundNumber});
      }
    }
    return seats[index];
  }
  return {api,code,store,round,view,elapse,verdict};
}

const pillar='Pilier de bar', tipsy='Client bourré', stranger='Inconnu du comptoir';
for(const [first,second,winner] of [[tipsy,stranger,pillar],[stranger,pillar,tipsy],[pillar,tipsy,stranger]]){
  test('Deux manches et victoire de '+winner,()=>{
    const {api,code,round,view,elapse,verdict}=fixture();
    const cards=new Map(round().seats.map(p=>[p.uid,p.card]));
    const out=verdict(first);
    assert.equal(view().phase,'verdict');
    assert.equal(view().result,undefined);
    assert.equal(JSON.stringify(view()).includes('word'),false);
    elapse(7999);
    assert.equal(view().phase,'verdict');
    elapse(1);
    assert.equal(view().roundNumber,2);
    assert.equal(view().names.length,3);
    const spectator=api.read(code,out.uid);
    assert.equal(spectator.spectator,true);
    assert.equal(spectator.word,undefined);
    for(const p of round().seats)assert.deepEqual(p.card,cards.get(p.uid));
    const uid=round().seats[0].uid;
    assert.throws(()=>api.act(code,uid,{type:'clue',turn:0,roundNumber:1}),/expirée/);
    assert.throws(()=>api.act(code,out.uid,{type:'clue',turn:0,roundNumber:2}));
    verdict(second);
    const end=view();
    assert.equal(end.phase,'finished');
    assert.equal(end.result.winner,winner);
    assert.equal(new Set(end.result.reveal.map(p=>p.name)).size,4);
    assert.equal(end.result.reveal.filter(p=>p.word===null).length,1);
    assert.ok(!JSON.stringify(end).includes('"uid"'));
    assert.deepEqual(api.read(code,out.uid).result,end.result);
    elapse(60000);
    assert.deepEqual(view(),end);
  });
}

test('deux manches sans départage se terminent sans vainqueur',()=>{
  const {view,verdict,elapse}=fixture();
  verdict(null);
  assert.equal(view().out.length,0);
  elapse(8000);
  assert.equal(view().names.length,4);
  verdict(null);
  assert.equal(view().phase,'finished');
  assert.equal(view().result.winner,null);
});

test('un absent ne bloque pas la manche et son abstention ne compte pas pour le siège zéro',()=>{
  const {api,code,round,view,elapse}=fixture();
  const {seats}=round();
  for(const [turn,p] of seats.entries())api.act(code,p.uid,{type:'clue',turn});
  assert.equal(view().voteDeadline,31000);
  for(const [i,target] of [1,0,1].entries())
    api.act(code,seats[i].uid,{type:'vote',ballot:1,target});
  elapse(29999);
  assert.equal(view().phase,'vote');
  elapse(1);
  assert.deepEqual(view().totals,[1,2,0,0]);
  assert.equal(view().eliminated,1);
  assert.equal('votes' in round(),false);
  elapse(8000);
  assert.equal(view().roundNumber,2);
  assert.equal(view().names.length,3);
});

test('sans majorité de participants, aucun détail publié puis fin après deux scrutins incomplets',()=>{
  const {api,code,round,view,elapse}=fixture();
  for(const number of [1,2]){
    for(let i=0;i<4;i++)elapse(30000);
    assert.equal(view().phase,'vote');
    api.act(code,round().seats[0].uid,{type:'vote',roundNumber:number,ballot:1,target:1});
    elapse(30000);
    assert.equal(view().noQuorum,true);
    assert.deepEqual(view().totals,[]);
    assert.equal(view().eliminated,null);
    assert.equal('votes' in round(),false);
    elapse(8000);
  }
  assert.equal(view().phase,'finished');
  assert.equal(view().result.winner,null);
});
