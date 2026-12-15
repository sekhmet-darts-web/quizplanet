import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {RoomStore} from './room-store.mjs';
import {comptoirHttp} from './comptoir-http.mjs';

async function fixture(t,wifiIPs=[],publicOrigin){
  let time=0;
  const aud='quizplanet-6cc60';
  const adminAuth={async verifyIdToken(token,revoked){
    if(!revoked||token==='invalid')throw Error();
    return {uid:token,aud,iss:'https://securetoken.google.com/'+aud};
  }};
  const server=createServer(comptoirHttp({adminAuth,wifiIPs,publicOrigin,store:new RoomStore(),
    access:{venueId:'alpha',ownerUid:'owner'},choosePair:()=>['Plat','Assiette'],clock:()=>time}));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const url='http://127.0.0.1:'+server.address().port+'/api/comptoir';
  async function post(uid,body,status=200){
    const res=await fetch(url,{method:'POST',headers:{authorization:'Bearer '+uid,
      'content-type':'application/json','x-forwarded-for':'192.0.2.1'},body:JSON.stringify(body)});
    assert.equal(res.status,status);
    assert.match(res.headers.get('cache-control'),/no-store/);
    const data=await res.json();
    if(status>=400)assert.deepEqual(data,{});
    return data;
  }
  return {post,advance:ms=>time+=ms};
}

test('HTTP distant, identité serveur, carte privée, vote et reconnexion',async t=>{
  const {post,advance}=await fixture(t,['192.0.2.1']);
  const create={type:'create',name:'A',owner:'owner',uid:'owner',onsite:true};
  await post('invalid',create,401);
  await post('guest',create,403);
  const {code,state}=await post('owner',create,201);
  assert.equal(state.remote,true);
  const users=['owner','b','c','d'];
  for(const name of users.slice(1))await post(name,{type:'join',code,name});
  await post('b',{type:'start',code,uid:'owner'},403);
  await post('owner',{type:'start',code});
  const poll={type:'liveState',code};
  await post('stranger',poll,403);
  const views=await Promise.all(users.map(uid=>post(uid,poll)));
  assert.equal(views.filter(v=>v.word===null).length,1);
  assert.ok(views.every(v=>!v.seats&&!v.role&&!v.players&&v.deadline===30000));
  for(let i=0;i<4;i++){
    advance(30000);
    await post('owner',poll);
  }
  await post('b',{type:'vote',code,target:(views[1].seat+1)%4,ballot:1});
  assert.equal((await post('b',poll)).hasVoted,true);
  const other=await post('c',poll);
  assert.equal(other.hasVoted,false);
  assert.equal(other.received,1);
  assert.equal('votes' in other,false);
  await post('owner',{type:'display',code},400);
});

test('deux tables Wi-Fi indépendantes, limitation des essais par compte',async t=>{
  const {post}=await fixture(t,['127.0.0.1']);
  const [a,b]=await Promise.all(['a','b'].map(name=>post(name,{name,type:'create'},201)));
  assert.equal(a.state.remote,false);
  assert.notEqual(a.code,b.code);
  await post('a',{type:'liveState',code:b.code},403);
  for(let i=0;i<10;i++)await post('c',{type:'join',code:'000000',name:'C'},403);
  await post('c',{type:'join',code:a.code,name:'C'},429);
  await post('d',{type:'join',code:a.code,name:'D'});
  assert.deepEqual((await post('b',{type:'liveState',code:b.code})).names,['b']);
});

test('une invitation expire à quinze minutes, même après une arrivée tardive',async t=>{
  const {post,advance}=await fixture(t);
  const create={type:'create',name:'A'};
  const {code,state}=await post('owner',create,201);
  assert.equal(state.expiresAt,900000);
  advance(899999);
  const guest=await post('guest',{type:'join',code,name:'B'});
  assert.equal(guest.expiresAt,state.expiresAt);
  advance(1);
  await post('late',{type:'join',code,name:'C'},403);
  await post('guest',{type:'liveState',code},403);
  await post('owner',{type:'start',code},403);
  const next=await post('owner',create,201);
  assert.equal(next.state.expiresAt,1800000);
  assert.deepEqual(next.state.names,['A']);
});

test('QR privé du propriétaire, origine imposée et fin des invitations au démarrage',async t=>{
  const {post}=await fixture(t,['127.0.0.1'],'https://quiz.example');
  const {code}=await post('owner',{type:'create',name:'A'},201);
  const local=await post('local',{type:'create',name:'L'},201);
  const request={type:'invite',code,origin:'https://untrusted.invalid',uid:'owner'};
  await post('local',{...request,code:local.code},403);
  await post('local',request,403);
  const data=await post('owner',request);
  assert.equal(data.link,'https://quiz.example/comptoir.html#'+code);
  assert.match(data.image,/^data:image\/svg\+xml;base64,/);
  for(const name of ['b','c','d'])await post(name,{type:'join',code,name});
  await post('b',request,403);
  await post('owner',{type:'start',code});
  await post('owner',request,403);
});

test('pas de QR sans origine HTTPS de confiance ni après expiration',async t=>{
  for(const publicOrigin of ['http://quiz.example','https://user@quiz.example','https://quiz.example/path'])
    assert.throws(()=>comptoirHttp({publicOrigin}),/Origine/);
  for(const origin of [undefined,'https://quiz.example']){
    const {post,advance}=await fixture(t,[],origin);
    const {code}=await post('owner',{type:'create',name:'A'},201);
    if(origin)advance(900000);
    await post('owner',{type:'invite',code},403);
  }
});
