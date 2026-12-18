import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {inviteImage} from './room-invite.mjs';
import {partyRooms} from './party-rooms.mjs';
import {partyHttp} from './party-http.mjs';

async function fixture(t,wifiIPs=[],publicOrigin,clock){
  const aud='quizplanet-6cc60';
  const adminAuth={async verifyIdToken(uid,revoked){
    if(!revoked||uid==='invalid')throw Error();
    return {uid,aud,iss:'https://securetoken.google.com/'+aud};
  }};
  const server=createServer(partyHttp({adminAuth,wifiIPs,publicOrigin,clock,access:{venueId:'alpha',ownerUid:'a'}}));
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
    const rematch={type:'rematch',code,kind:'a-cote',name:'Faux'};
    await post('a',rematch,403);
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
    await post('B',rematch,403);
    const replay=await post('a',rematch);
    assert.notEqual(replay.code,code);
    assert.equal(replay.state.kind,kind);
    assert.equal(replay.state.phase,'lobby');
    assert.deepEqual(replay.state.names,['A']);
    assert.equal(replay.state.readyCount,0);
    await post('B',{type:'liveState',code:replay.code},403);
    // A lost response must not strand the host or consume the creation quota.
    for(let i=0;i<4;i++)assert.deepEqual(await post('a',rematch),replay);
    await post('B',rematch,403);
    const old=await post('B',{type:'liveState',code});
    assert.equal(old.phase,'fin');
    assert.ok(!JSON.stringify(old).includes(replay.code));
    assert.equal((await post('B',{type:'join',code:replay.code,name:'B'})).phase,'lobby');
    await post('C',{type:'join',code:replay.code,name:'C'});
    const resumed=await post('a',rematch);
    assert.deepEqual(resumed.state.names,['A','B','C']);
    await post('a',{type:'start',code:replay.code});
    await post('a',rematch,403);
  });
}

const origin='https://bar.example';
for(const kind of ['a-cote','grand-bluff','qui-de-nous','dilemme','red-flag']){
  test('QR privé à la demande dans le salon du propriétaire · '+kind,async t=>{
    const post=await fixture(t,[],origin);
    const {code,state}=await post('a',{type:'create',kind,name:'A'},201);
    assert.equal(state.canInvite,true);
    const request={type:'invite',code,uid:'a',host:true,remote:true,publicOrigin:'https://other.example'};
    await post('invalid',request,401);
    await post('stranger',request,403);
    const url=origin+'/ambiance.html#'+code;
    assert.deepEqual(await post('a',request),{url,image:inviteImage(url)});
    for(const name of ['B','C']){
      const guest=await post(name,{type:'join',code,name});
      assert.equal(guest.canInvite,undefined);
      await post(name,request,403);
    }
    const poll=await post('a',{type:'liveState',code});
    assert.equal(poll.canInvite,true);
    assert.equal(poll.image,undefined);
    assert.equal(poll.url,undefined);
    assert.equal((await post('a',{type:'start',code})).canInvite,undefined);
    await post('a',request,403);
  });
}

test('QR refusé pour un hôte ordinaire, une origine absente ou un salon expiré',async t=>{
  let time=0;
  const post=await fixture(t,['127.0.0.1'],origin,()=>time);
  const create={type:'create',kind:'dilemme',name:'A'};
  const local=await post('B',create,201);
  assert.equal(local.state.canInvite,undefined);
  await post('B',{type:'invite',code:local.code},403);
  const {code}=await post('a',create,201);
  time+=15*60*1000;
  await post('a',{type:'invite',code},403);
  const fallback=await fixture(t);
  const room=await fallback('a',create,201);
  assert.equal(room.state.canInvite,undefined);
  await fallback('a',{type:'invite',code:room.code},403);
});

test('Origine HTTPS simple et longueur du QR contrôlées avant le service',()=>{
  for(const publicOrigin of ['http://bar.example','https://user:pass@bar.example',
    origin+'/path',origin+'?a=1',origin+'#123456','https://'+'a'.repeat(60)+'.example']){
    assert.throws(()=>partyHttp({publicOrigin}),/Origine publique|Invitation trop longue/);
  }
});

import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';

const mobile=readFileSync(new URL('../js/ambiance.mjs',import.meta.url),'utf8').replace(/^export /gm,'');
function phone(post,uid,hash='',saved=[]){
  class Element{
    constructor(tag){this.tag=tag;this.children=[];}
    append(child){child.parentElement=this;this.children.push(child);}
    replaceChildren(){this.children=[];}
    all(){return [this,...this.children.flatMap(n=>n.all())];}
    add(option){this.value??=option.value;}
    reportValidity(){return !!this.value;}
  }
  const play=new Element(),notice=new Element();
  const nodes={'#play':play,'#notice':notice,'#room':new Element(),'#title':new Element()};
  const storage=new Map(saved),calls=[];
  let poll,visibility;
  const events={};
  const document={querySelector:id=>nodes[id],createElement:t=>new Element(t),
    addEventListener:(type,fn)=>{if(type==='visibilitychange')visibility=fn;}};
  const location={origin,hash,pathname:'/ambiance.html',search:''};
  const context={document,location,URLSearchParams,AbortSignal,
    history:{replaceState(){location.hash='';}},
    window:{addEventListener:(type,fn)=>{events[type]=fn;},prompt:()=> 'Béatrice',confirm:()=>true},sessionStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    setInterval(){},clearTimeout(){},setTimeout(fn){poll=fn;},
    Option:class{constructor(label,value){this.value=value;}},
    getToken:async()=>uid,
    fetch:async(path,options)=>{
      const body=JSON.parse(options.body);
      calls.push(body.type);
      const data=await post(options.headers.Authorization.slice(7),body,body.type==='create'?201:200);
      return Response.json(data);
    }};
  runInNewContext(mobile+'\nmount(getToken);',context);
  return {calls,storage,location,notice,events,poll:()=>poll(),hide(){document.hidden=true;visibility();},
    gameSelect:()=>play.all().find(n=>n.tag==='select'),
    inputs:()=>play.all().filter(n=>n.tag==='input'),
    button:label=>play.all().find(n=>n.textContent===label),
    image:()=>play.all().find(n=>n.tag==='img')};
}

test('Téléphones simulés et API réelle, du QR privé au salon sans inscription automatique',async t=>{
  const post=await fixture(t,[],origin);
  const host=phone(post,'a');
  host.inputs()[0].value='Alice';
  host.button('Créer une table').onclick();
  async function ready(predicate){
    for(let n=0;n<100;n++){
      if(predicate())return;
      await new Promise(resolve=>setTimeout(resolve,10));
    }
    assert.fail('Écran attendu indisponible');
  }
  await ready(()=>host.button('Afficher mon QR code'));
  await host.button('Afficher mon QR code').onclick();
  const link=host.inputs()[0].value;
  assert.equal(host.image().src,inviteImage(link));
  const guest=phone(post,'B',new URL(link).hash);
  assert.equal(guest.location.hash,'');
  assert.equal(guest.inputs()[1].value,link.slice(-6));
  assert.deepEqual(guest.calls,[]);
  assert.equal(guest.button('Créer une table'),undefined);
  guest.inputs()[0].value='Béa';
  guest.button('Rejoindre').onclick();
  await ready(()=>guest.storage.size);
  assert.equal(guest.button('Afficher mon QR code'),undefined);
  await host.poll();
  assert.ok(host.image());
  assert.deepEqual(host.calls,['create','invite','liveState']);
  host.button('Masquer mon QR code').onclick();
  assert.equal(host.image(),undefined);
  await host.button('Afficher mon QR code').onclick();
  await guest.button('Modifier mon pseudo').onclick();
  assert.ok(guest.button('Alice · Béatrice'));
  await guest.button('Quitter la table').onclick();
  assert.equal(guest.storage.size,0);
  assert.ok(guest.button('Créer une table'));
  host.hide();
  assert.equal(host.image(),undefined);
  assert.equal(host.inputs().length,0);
  assert.ok(phone(post,'C','#1234567').button('Créer une table'));
});

test('Un invité quitte le salon et libère son pseudo, seul l’hôte peut fermer la table',async t=>{
  const post=await fixture(t,[],origin);
  const create={type:'create',kind:'grand-bluff',name:'Alice'};
  const {code}=await post('a',create,201);
  const join={type:'join',code,name:'Béa'};
  await post('B',join);
  await post('B',{code,type:'cancel',host:true},403);
  await post('a',{code,type:'leave'},403);
  await post('C',{code,type:'leave'},403);
  assert.deepEqual(await post('B',{code,type:'leave'}),{phase:'left',kind:create.kind});
  await post('B',{code,type:'liveState'},403);
  assert.deepEqual((await post('C',join)).names,['Alice','Béa']);
  const closed={phase:'closed',kind:create.kind};
  assert.deepEqual(await post('a',{code,type:'cancel'}),closed);
  assert.deepEqual(await post('C',{code,type:'liveState'}),closed);
  await post('B',{code,type:'liveState'},403);
  await post('a',{code,type:'invite'},403);
  await post('C',join,403);
  await post('a',{code,type:'start'},403);
  assert.notEqual((await post('a',create,201)).code,code);
});

test('Annulation et départ exigent la présence locale et restent impossibles en partie',async t=>{
  const rooms=partyRooms({access:{ownerUid:'a',venueId:'alpha'}});
  const local=rooms.create('B','dilemme','Bob',true).code;
  rooms.act(local,'C',{type:'join',name:'Cam'},true);
  assert.throws(()=>rooms.act(local,'C',{type:'leave'},false),/Table inaccessible/);
  assert.throws(()=>rooms.act(local,'B',{type:'cancel'},false),/Table inaccessible/);
  rooms.act(local,'B',{type:'cancel'},true);
  assert.deepEqual(rooms.display(local),{phase:'closed'});
  const post=await fixture(t,['127.0.0.1']);
  const {code}=await post('B',{type:'create',kind:'red-flag',name:'B'},201);
  for(const uid of ['C','D'])await post(uid,{type:'join',name:uid,code});
  await post('B',{type:'start',code});
  await post('B',{type:'cancel',code},403);
  await post('C',{type:'leave',code},403);
  assert.equal((await post('D',{type:'liveState',code})).phase,'vote');
});

test('Une seule carte échangée en privé, sans soumettre le choix ni prolonger le délai',async t=>{
  const post=await fixture(t);
  const {code}=await post('a',{type:'create',kind:'a-cote',name:'A'},201);
  for(const name of ['B','C'])await post(name,{type:'join',code,name});
  const host=await post('a',{type:'start',code});
  const read={type:'liveState',code};
  const before=await post('B',read);
  const exchange={type:'exchange',code,round:1,index:2,uid:'a'};
  await post('stranger',exchange,403);
  const after=await post('B',exchange);
  assert.deepEqual(after.hand.filter(c=>!before.hand.includes(c)),[after.hand[2]]);
  assert.equal(after.canExchange,false);
  assert.equal(after.sent,false);
  assert.equal(after.deadline,before.deadline);
  assert.deepEqual(await post('a',read),host);
  assert.deepEqual(await post('B',read),after);
  await post('B',exchange,403);
  assert.ok((await post('B',{...exchange,type:'choix'})).sent);
});

for(const kind of ['grand-bluff','a-cote','red-flag','dilemme','qui-de-nous']){
  test('Inscriptions verrouillées par l’hôte, reprise et réouverture · '+kind,async t=>{
    const post=await fixture(t,['127.0.0.1'],'https://example.org');
    const {code}=await post('a',{type:'create',kind,name:'A'},201);
    const other=await post('x',{type:'create',kind,name:'X'},201);
    const join={type:'join',code,name:'B'};
    await post('b',join);
    await post('b',{code,type:'lock',uid:'a'},403);
    const locked=await post('a',{code,type:'lock'});
    assert.equal(locked.locked,true);
    assert.equal(locked.canInvite,undefined);
    await post('a',{code,type:'invite'},403);
    await post('c',{...join,name:'C',locked:false},403);
    await post('b',{code,type:'unlock'},403);
    assert.deepEqual((await post('b',join)).names,['A','B']);
    assert.equal((await post('b',{code,type:'liveState'})).locked,true);
    await post('c',{...join,code:other.code,name:'C'});
    await post('b',{code,type:'leave'});
    await post('b',join,403);
    assert.equal((await post('a',{code,type:'unlock'})).canInvite,true);
    await post('b',join);
    await post('c',{...join,name:'C'});
    await post('a',{code,type:'lock'});
    await post('a',{code,type:'start'});
    await post('a',{code,type:'unlock'},403);
  });
}

for(const kind of ['a-cote','grand-bluff','qui-de-nous','dilemme','red-flag']){
  test('Retour du cache de navigation sans ancien QR · '+kind,async()=>{
    const code='123456',url=origin+'/ambiance.html#'+code;
    const host=phone(async(_,body)=>{
      if(body.type==='invite')return {url,image:inviteImage(url)};
      return {code,state:{kind,phase:'lobby',host:true,remote:true,canInvite:true,names:['Alice']}};
    },'a');
    host.inputs()[0].value='Alice';
    host.button('Créer une table').onclick();
    await new Promise(resolve=>setImmediate(resolve));
    await host.button('Afficher mon QR code').onclick();
    assert.ok(host.image());
    host.events.pagehide?.({persisted:true});
    assert.equal(host.image(),undefined);
    assert.equal(host.inputs().length,0);
    await host.events.pageshow({persisted:true});
    assert.deepEqual(host.calls,['create','invite','liveState']);
    assert.equal(host.image(),undefined);
    assert.ok(host.button('Afficher mon QR code'));
    const delayed=host.button('Afficher mon QR code').onclick();
    host.events.pagehide({persisted:true});
    await delayed;
    assert.equal(host.image(),undefined);
    await host.events.pageshow({persisted:true});
    assert.equal(host.image(),undefined);
    await host.button('Afficher mon QR code').onclick();
    assert.ok(host.image());
  });
}

test('Le changement de jeu garde le groupe, le verrou, la durée et les droits du salon',async t=>{
  let now=1000;
  const post=await fixture(t,[],origin,()=>now);
  const {code,state}=await post('a',{type:'create',kind:'a-cote',name:'A'},201);
  for(const name of ['B','C'])await post(name,{type:'join',code,name});
  await post('a',{type:'lock',code});
  const change={type:'changeGame',code,kind:'grand-bluff'};
  await post('B',{...change,host:true},403);
  await post('x',change,403);
  await post('a',{...change,kind:'comptoir'},403);
  now+=20000;
  for(const kind of ['grand-bluff','qui-de-nous','dilemme','red-flag','a-cote']){
    const v=await post('a',{...change,kind});
    assert.equal(v.kind,kind);
    assert.deepEqual(v.names,['A','B','C']);
    assert.equal(v.expiresAt,state.expiresAt);
    assert.equal(v.locked,true);
    assert.equal(v.remote,true);
    assert.equal((await post('C',{type:'liveState',code})).kind,kind);
  }
  await post('x',{type:'join',code,name:'X'},403);
  await post('a',{type:'invite',code},403);
  assert.equal((await post('a',{type:'start',code})).phase,'choix');
  await post('a',change,403);
  assert.equal((await post('B',{type:'liveState',code})).phase,'choix');
});

test('Téléphones · l’hôte change de jeu et les invités retrouvent la table sous le bon titre',async t=>{
  const post=await fixture(t,[],origin);
  const host=phone(post,'a');
  host.inputs()[0].value='Alice';
  host.button('Créer une table').onclick();
  async function ready(predicate){
    for(let n=0;n<100;n++){
      if(predicate())return;
      await new Promise(resolve=>setTimeout(resolve,10));
    }
    assert.fail('Salon indisponible');
  }
  await ready(()=>host.storage.size);
  const code=host.storage.get('qp-ambiance-a-cote');
  const guest=phone(post,'B','#'+code);
  guest.inputs()[0].value='Bob';
  guest.button('Rejoindre').onclick();
  await ready(()=>guest.storage.size);
  await host.poll();
  assert.equal(guest.button('Le Grand Bluff'),undefined);
  await host.button('Le Grand Bluff').onclick();
  await guest.poll();
  for(const p of [host,guest]){
    assert.equal(p.storage.get('qp-ambiance-grand-bluff'),code);
    assert.ok(!p.storage.has('qp-ambiance-a-cote'));
    assert.ok(p.button('Alice · Bob'));
  }
});

test('Aperçu dépliant des cinq jeux sans ouvrir de table ni dévoiler de contenu aux invités',()=>{
  const host=phone(null,'a');
  const select=host.gameSelect();
  assert.ok(host.button('Règles du jeu · Complètement à côté'));
  assert.ok(host.button('3 à 10 joueurs · Un téléphone par personne · TV facultative'));
  for(const [kind,label,fragment] of [
    ['grand-bluff','Le Grand Bluff','45 secondes'],
    ['qui-de-nous','Qui de nous ?','Désigne'],
    ['dilemme','Le Dilemme','pronostic'],
    ['red-flag','Red Flag','portraits'],
    ['a-cote','Complètement à côté','2 min']
  ]){
    select.value=kind;
    select.onchange();
    const summary=host.button('Règles du jeu · '+label);
    assert.equal(summary.tag,'summary');
    assert.equal(summary.parentElement.tag,'details');
    assert.ok(summary.parentElement.children.at(-1).textContent.includes(fragment));
  }
  assert.deepEqual(host.calls,[]);
  const guest=phone(null,'b','#123456');
  assert.ok(!guest.button('Règles du jeu · Complètement à côté'));
  assert.ok(guest.button('Rejoindre'));
  assert.deepEqual(guest.calls,[]);
});

test('Coller un code ou une invitation locale sans rejoindre automatiquement',()=>{
  const client=phone(null,'a');
  const pin=client.inputs()[1];
  function paste(value){
    let intercepted=false;
    pin.onpaste({preventDefault(){intercepted=true;},clipboardData:{getData:()=>value}});
    assert.ok(intercepted);
    return pin.value;
  }
  for(const raw of ['001234','001 234','001-234',' 001 234 ','https://bar.example/ambiance.html#001234'])
    assert.equal(paste(raw),'001234');
  for(const raw of ['0012345','00123','001abc234','https://autre.example/ambiance.html#001234',
    'https://bar.example/autre.html#001234','https://bar.example/ambiance.html#001234?x=1'])
    assert.equal(paste(raw),'');
  assert.deepEqual(client.calls,[]);
});

test('Présence volontaire par jeu, sans bloquer le départ ni identifier les retardataires',async t=>{
  const post=await fixture(t,[],origin);
  const kind='dilemme';
  const {code,state}=await post('a',{type:'create',kind,name:'Alice'},201);
  const signal={type:'ready',code,kind,uid:'a'};
  await post('X',signal,403);
  const join={type:'join',code,name:'Bob'};
  await post('b',join);
  for(let i=0;i<2;i++)assert.equal((await post('b',signal)).readyCount,1);
  const host=await post('a',{type:'liveState',code});
  assert.equal(host.myReady,false);
  assert.equal(host.readyCount,1);
  assert.equal(host.expiresAt,state.expiresAt);
  assert.equal((await post('b',{...signal,type:'unready'})).readyCount,0);
  await post('b',signal);
  await post('b',{type:'leave',code});
  assert.equal((await post('b',join)).myReady,false);
  assert.equal((await post('a',signal)).readyCount,1);
  const switched=await post('a',{type:'changeGame',kind:'red-flag',code});
  assert.equal(switched.readyCount,0);
  await post('b',signal,403);
  await post('c',{...join,name:'Cléo'});
  const play=await post('a',{type:'start',code});
  assert.equal(play.readyCount,undefined);
  await post('b',{...signal,kind:'red-flag'},403);
});

test('Retour au premier plan pendant une requête lente · seule la main fraîche est affichée',async()=>{
  let release;
  const hand=card=>({kind:'a-cote',phase:'choix',round:1,situation:'Au bar ___.',hand:[card],names:['A','B','C']});
  let polls=0;
  const client=phone(async(_,body)=>{
    if(body.type==='create')return {code:'123456',state:hand('première carte')};
    if(++polls===1)return new Promise(resolve=>{release=resolve;});
    return hand('carte actuelle');
  },'a');
  client.inputs()[0].value='Alice';
  client.button('Créer une table').onclick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(client.button('première carte'));
  const delayed=client.poll();
  await new Promise(resolve=>setImmediate(resolve));
  client.events.pagehide({persisted:true});
  assert.ok(!client.button('première carte'));
  await client.events.pageshow({persisted:true});
  release(hand('carte périmée'));
  await delayed;
  assert.ok(!client.button('carte périmée'));
  assert.ok(client.button('carte actuelle'));
  assert.deepEqual(client.calls,['create','liveState','liveState']);
});

test('Revanche mobile · une nouvelle table remplace le code mémorisé après confirmation',async()=>{
  const client=phone(async(_,body)=>{
    if(body.type==='create')return {code:'123456',state:{kind:'a-cote',host:true,phase:'fin',
      round:5,names:['Alice','Bob','Chloé'],scores:[1,0,0],winners:['Alice'],results:[]}};
    assert.deepEqual(body,{code:'123456',type:'rematch'});
    return {code:'654321',state:{kind:'a-cote',host:true,phase:'lobby',names:['Alice']}};
  },'a');
  client.inputs()[0].value='Alice';
  client.button('Créer une table').onclick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(client.button('Classement final'));
  await client.button('Nouvelle table pour la revanche').onclick();
  assert.equal(client.storage.get('qp-ambiance-a-cote'),'654321');
  assert.ok(client.button('Lancer la partie').disabled);
  assert.ok(!client.button('Classement final'));
});

test('Revanche · perte de la première réponse puis récupération du salon sur téléphone',async()=>{
  let attempts=0;
  const client=phone(async(_,body)=>{
    if(body.type==='create')return {code:'123456',state:{kind:'a-cote',host:true,phase:'fin',
      round:5,names:['Alice','Bob','Chloé'],scores:[1,0,0],winners:['Alice'],results:[]}};
    assert.deepEqual(body,{code:'123456',type:'rematch'});
    if(++attempts===1)throw Error('Connexion interrompue');
    return {code:'654321',state:{kind:'a-cote',host:true,phase:'lobby',names:['Alice']}};
  },'a');
  client.inputs()[0].value='Alice';
  client.button('Créer une table').onclick();
  await new Promise(resolve=>setImmediate(resolve));
  const retry=()=>client.button('Nouvelle table pour la revanche').onclick();
  await retry();
  assert.match(client.notice.textContent,/Réessaie/);
  assert.ok(client.button('Classement final'));
  assert.equal(client.storage.get('qp-ambiance-a-cote'),'123456');
  await retry();
  assert.equal(client.storage.get('qp-ambiance-a-cote'),'654321');
  assert.equal(client.notice.textContent,'');
});

test('Invitation · décliner ou retrouver une autre table sans dévoiler son code',async()=>{
  const saved=[['qp-ambiance-a-cote','001234'],['qp-ambiance-red-flag','123456'],
    ['qp-ambiance-dilemme','invalide']];
  const p=phone(async(_,body)=>{
    assert.deepEqual(body,{type:'liveState',code:'001234'});
    return {phase:'lobby',kind:'a-cote',names:['Alice'],host:false};
  },'a','#123456',saved);
  assert.deepEqual(p.calls,[]);
  assert.equal(p.button('Reprendre · Red Flag'),undefined);
  assert.equal(p.button('Reprendre · Le Dilemme'),undefined);
  assert.equal(p.button('001234'),undefined);
  p.button('Ignorer cette invitation').onclick();
  assert.ok(p.button('Créer une table'));
  assert.ok(!p.inputs()[1].value);
  assert.deepEqual([...p.storage],saved);
  assert.deepEqual(p.calls,[]);
  await p.button('Reprendre · Complètement à côté').onclick();
  assert.deepEqual(p.calls,['liveState']);
  assert.ok(p.button('Quitter la table'));
  assert.equal(p.storage.get('qp-ambiance-red-flag'),'123456');
});

test('Reprise en cours · un second clic ne rejoint pas une autre table',async()=>{
  const p=phone(async()=>({phase:'lobby',kind:'dilemme',names:['A'],host:false}),
    'a','#654321',[['qp-ambiance-dilemme','123456']]);
  p.inputs()[0].value='Alice';
  const restore=p.button('Reprendre · Le Dilemme').onclick();
  p.button('Rejoindre').onclick();
  await restore;
  assert.deepEqual(p.calls,['liveState']);
  assert.equal(p.storage.get('qp-ambiance-dilemme'),'123456');
});
