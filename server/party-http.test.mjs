import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {partyHttp} from './party-http.mjs';

async function fixture(t,wifiIPs=[]){
  const aud='quizplanet-6cc60';
  const adminAuth={async verifyIdToken(uid,revoked){
    if(!revoked||uid==='invalid')throw Error();
    return {uid,aud,iss:'https://securetoken.google.com/'+aud};
  }};
  const server=createServer(partyHttp({adminAuth,wifiIPs,access:{venueId:'alpha',ownerUid:'a'}}));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  return async(uid,body,status=200)=>{
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/party',{
      method:'POST',headers:{authorization:'Bearer '+uid,'content-type':'application/json',
        'x-forwarded-for':'192.0.2.1'},body:JSON.stringify(body)});
    assert.equal(res.status,status);
    assert.match(res.headers.get('cache-control'),/no-store/);
    const data=await res.json();
    if(status>=400)assert.deepEqual(data,{});
    return data;
  };
}

test('HTTP — trois narrateurs à distance, vérité et votes privés, accès limité',async t=>{
  const post=await fixture(t,['192.0.2.1']);
  const create={type:'create',kind:'grand-bluff',name:'A',uid:'a',onsite:true};
  await post('invalid',create,401);
  await post('b',create,403);
  const {code}=await post('a',create,201);
  const users=['a','b','c'];
  for(const name of users.slice(1))await post(name,{type:'join',code,name});
  await post('b',{type:'start',code,uid:'a'},403);
  await post('a',{type:'start',code});
  await post('x',{type:'liveState',code},403);
  await post('a',{type:'display',code},400);
  for(const [i,uid] of users.entries()){
    const round=i+1;
    const v=await post(uid,{type:'story',code,story:'Anecdote '+round,trueStory:false,round});
    assert.equal(v.narrator,i);
    assert.equal('trueStory' in v,false);
    for(const voter of users.filter(u=>u!==uid))await post(voter,{type:'vote',code,guess:false,round});
    const result=await post(uid,{type:'liveState',code});
    assert.equal(result.trueStory,false);
    assert.equal('votes' in result,false);
    if(round<3)await post('a',{type:'suite',round,code});
    else assert.equal(result.phase,'fin');
  }
});

test('HTTP — Wi-Fi local, une seule main par téléphone, reprise et refus des doubles choix',async t=>{
  const post=await fixture(t,['127.0.0.1']);
  const {code,state}=await post('b',{type:'create',name:'B',kind:'a-cote'},201);
  assert.equal(state.remote,false);
  for(const name of ['x','y'])await post(name,{type:'join',name,code});
  const host=await post('b',{type:'start',code});
  const x=await post('x',{type:'liveState',code});
  assert.equal(x.hand.length,5);
  assert.ok(x.hand.every(c=>!host.hand.includes(c)));
  const choice={type:'choix',round:1,index:0,code};
  await post('x',choice);
  await post('x',choice,403);
  assert.equal((await post('x',{type:'liveState',code})).sent,true);
});

for(const kind of ['qui-de-nous','dilemme','red-flag']){
  test('HTTP — cinq manches et reconnexion pour '+kind,async t=>{
    const post=await fixture(t);
    const {code}=await post('a',{type:'create',kind,name:'A'},201);
    for(const name of ['B','C'])await post(name,{type:'join',code,name});
    await post('a',{type:'start',code});
    for(let round=1;round<=5;round++){
      for(const [i,uid] of ['a','B','C'].entries()){
        const index=kind==='qui-de-nous'?(i+1)%3:i%2;
        await post(uid,{type:'vote',round,code,index,guess:false});
        if(!i){
          const view=await post(uid,{type:'liveState',code});
          assert.equal(view.sent,true);
          assert.equal(view.kind,kind);
          assert.equal(view.result,undefined);
          assert.equal(view.totals,undefined);
        }
      }
      const result=await post('B',{type:'liveState',code});
      assert.equal(result.phase,round===5?'fin':'verdict');
      if(round<5)await post('a',{type:'suite',round,code});
    }
  });
}
