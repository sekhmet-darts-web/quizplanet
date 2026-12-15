import test from 'node:test';
import assert from 'node:assert/strict';
import {RoomController} from './room-controller.mjs';
import {RoomStore} from './room-store.mjs';
import {roomAccess} from './room-access.mjs';
import {roomLink,inviteImage,inviteMatrix} from './room-invite.mjs';

const access={ownerUid:'verified-owner',venueId:'alpha'};
const setup=()=>new RoomController({
  access,store:new RoomStore(),clock:()=>1000,
  questions:{a:{text:'Test',options:['a','b','c','d'],correct:1,level:2}},
  getSettings:()=>({mode:'free',games:{quiz:true},minimumPlayers:2})
});
const host={uid:access.ownerUid,name:'Admin',ids:['a']};

test('remote owner and guest play, with only the owner able to start',()=>{
  const c=setup();
  const {code,state}=c.create(host);
  assert.match(code,/^[0-9]{6}$/);
  assert.equal(state.inviteVenue,'alpha');
  const game=c.store.read(code).game;
  assert.ok(c.authorize(host.uid,'invite',game));
  assert.throws(()=>c.read(code,'guest'));
  c.act(code,'guest',{type:'join',name:'Bob'});
  assert.equal(c.read(code,'guest').isOwner,false);
  assert.throws(()=>c.act(code,'guest',{type:'start'}));
  c.act(code,host.uid,{type:'start'});
  assert.equal(c.act(code,'guest',{type:'answer',choice:1}).myAnswer,1);
  assert.equal(c.act(code,host.uid,{type:'answer',choice:0}).myAnswer,0);
  assert.throws(()=>c.act(code,'late',{type:'join',name:'Late'}));
  assert.equal(c.authorize(host.uid,'invite',c.store.read(code).game),false);
});

test('no inherited access, no name or client flag override and no remote redemption',()=>{
  const c=setup();
  const {code}=c.create(host);
  c.act(code,'guest',{type:'join',name:'Bob'});
  const request={...host,uid:'guest',remote:true,inviteVenue:'alpha',isAdmin:true};
  assert.throws(()=>c.create(request));
  const local=c.create(request,true);
  assert.equal(local.state.inviteVenue,undefined);
  assert.throws(()=>c.act(local.code,'other',{type:'join',name:'Other'}));
  c.act(local.code,'other',{type:'join',name:'Other'},true);
  assert.throws(()=>c.read(local.code,'other'));
  const game=c.store.read(code).game;
  assert.equal(c.authorize('guest','redeem',game),false);
  assert.equal(c.authorize('guest','invite',game),false);
  assert.equal(roomAccess({...access,venueId:'beta'})('guest','liveState',game),false);
  assert.equal(roomAccess({...access,ownerUid:'replacement'})('guest','liveState',game),false);
  assert.throws(()=>roomAccess({venueId:'alpha'}));
});

test('QR points to a single room and strips unrelated credentials and parameters',()=>{
  const link=roomLink('https://example.org/?token=test#secret','123456');
  assert.equal(link,'https://example.org/?room=123456');
  assert.throws(()=>roomLink('http://example.org','123456'));
  assert.throws(()=>roomLink('https://example.org','12345'));
  assert.match(inviteImage(link),/^data:image\/svg\+xml;base64,/);
  assert.throws(()=>inviteMatrix('x'.repeat(79)));
  assert.ok(inviteMatrix(link).flat().every(v=>typeof v==='boolean'));
});
