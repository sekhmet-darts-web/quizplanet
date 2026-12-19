import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {barHttp} from './bar-http.mjs';
import {barSettings} from './bar-start.mjs';

const web={apiKey:'web-key',authDomain:'example.test',projectId:'quizplanet-6cc60',appId:'web-app'};
async function fixture(t,firebaseConfig,wifiIPs=[],publicOrigin,venueId='alpha',quizPlayerUrl){
  const adminAuth={async verifyIdToken(uid,revoked){
    if(!revoked)throw Error();
    return {uid,aud:web.projectId,iss:'https://securetoken.google.com/'+web.projectId};
  }};
  const access={venueId,ownerUid:'owner'};
  const server=createServer(barHttp({adminAuth,access,firebaseConfig,wifiIPs,publicOrigin,quizPlayerUrl}));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  return (path,options)=>fetch('http://127.0.0.1:'+server.address().port+path,options);
}

test('Menu du lieu, pages et modules autorisés uniquement',async t=>{
  const get=await fixture(t);
  const menu=await get('/bar/alpha');
  assert.equal(menu.status,200);
  assert.equal(await menu.text(),await (await get('/')).text());
  for(const path of ['/bar.html','/ambiance.html?game=dilemme','/comptoir.html',
    '/js/bar-auth.mjs','/js/ambiance.mjs','/js/ambiance-nouveaux.mjs','/js/comptoir-mobile.mjs']){
    const res=await get(path);
    assert.equal(res.status,200,path);
    assert.match(res.headers.get('content-type'),path.endsWith('.mjs')?/javascript/:/html/);
  }
  for(const path of ['/bar/beta','/server/bar-http.mjs','/js/questions-v2.js','/.env','/js/%2f..%2fserver/firebase-auth.mjs'])
    assert.equal((await get(path)).status,404);
  assert.equal((await get('/bar.html',{method:'POST'})).status,405);
});

test('Configuration web filtrée et indisponible si le projet est incorrect',async t=>{
  const get=await fixture(t,{...web,private_key:'secret',ownerUid:'owner'});
  const config=await get('/api/client-config');
  assert.match(config.headers.get('cache-control'),/no-store/);
  assert.deepEqual(await config.json(),web);
  const other=await fixture(t,{...web,projectId:'wrong'});
  assert.equal((await other('/api/client-config')).status,503);
});

test('Les deux API partagent le contrôle d’identité et conservent leurs salles',async t=>{
  const get=await fixture(t);
  for(const path of ['/api/party','/api/comptoir']){
    const post=(uid,data)=>get(path,{method:'POST',headers:{'content-type':'application/json',
      'x-forwarded-for':'127.0.0.1',...(uid?{authorization:'Bearer '+uid}:{})},body:JSON.stringify(data)});
    const create={type:'create',kind:'grand-bluff',name:'Max',onsite:true};
    assert.equal((await post(null,create)).status,401);
    assert.equal((await post('guest',create)).status,403);
    const response=await post('owner',create);
    assert.equal(response.status,201);
    const {code}=await response.json();
    assert.match(code,/^\d{6}$/);
    assert.equal((await post('guest',{type:'join',name:'Lou',code})).status,200);
  }
});

test('Présence sur les deux API établie par le pair direct uniquement',async t=>{
  const direct=await fixture(t,web,['127.0.0.1']);
  const distant=await fixture(t,web,['192.0.2.1']);
  for(const path of ['/api/party','/api/comptoir']){
    const options={method:'POST',headers:{'content-type':'application/json',
      authorization:'Bearer visitor','x-forwarded-for':'192.0.2.1'},
      body:JSON.stringify({type:'create',kind:'dilemme',name:'Lou'})};
    assert.equal((await distant(path,options)).status,403);
    const response=await direct(path,options);
    assert.equal(response.status,201);
    assert.equal((await response.json()).state.remote,false);
  }
});

test('Lancement HTTPS sans adresse implicite ni secrets dans la configuration web',()=>{
  const env={BAR_OWNER_UID:'owner',BAR_VENUE_ID:'alpha',BAR_PUBLIC_ORIGIN:'https://example.test/',
    FIREBASE_WEB_API_KEY:web.apiKey,FIREBASE_WEB_APP_ID:web.appId,BAR_TLS_KEY:'/key',BAR_TLS_CERT:'/cert',
    GOOGLE_APPLICATION_CREDENTIALS:'/private'};
  assert.equal(barSettings({...env,BAR_QUIZ_PLAYER_URL:' https://jeu.example/play.html '}).options.quizPlayerUrl,'https://jeu.example/play.html');
  const {port,options}=barSettings(env);
  assert.equal(port,8443);
  assert.deepEqual(options.wifiIPs,[]);
  assert.equal(options.publicOrigin,'https://example.test');
  assert.deepEqual(options.firebaseConfig,{...web,authDomain:'quizplanet-6cc60.firebaseapp.com'});
  assert.deepEqual(barSettings({...env,BAR_WIFI_IPS:'127.0.0.1, ::1'}).options.wifiIPs,['127.0.0.1','::ffff:127.0.0.1','::1']);
  for(const bad of [{BAR_PUBLIC_ORIGIN:'http://example.test'},{BAR_OWNER_UID:''},{PORT:'0'},
    {BAR_TLS_KEY:''},{BAR_WIFI_IPS:'*'},{BAR_PUBLIC_ORIGIN:'https://secret@example.test'}])
    assert.throws(()=>barSettings({...env,...bad}));
});

import {bindPlayer} from '../js/bar-auth.mjs';
import {roomKey} from '../js/ambiance.mjs';

test('Jeton renouvelé à chaque demande, changement de compte bloqué même en cours de lecture',async()=>{
  let calls=0;
  const user={uid:'Alice',getIdToken:async()=>String(++calls)};
  const auth={currentUser:user};
  const get=bindPlayer(auth,user);
  assert.equal(await get(),'1');
  assert.equal(await get(),'2');
  const pending=get();
  auth.currentUser={uid:'Bob'};
  await assert.rejects(pending);
  await assert.rejects(get());
  assert.equal(calls,3);
  assert.throws(()=>bindPlayer(auth,null));
});

test('Les six liens du menu ouvrent les bons salons et gardent des codes de reprise séparés',async t=>{
  const get=await fixture(t,web,["127.0.0.1"]);
  const html=await (await get('/bar/alpha')).text();
  const links=Array.from(html.matchAll(/<a href="([^"]+)"/g),m=>m[1]);
  assert.equal(links.length,6);
  assert.ok(links.includes('/comptoir.html'));
  const keys=new Set();
  for(const link of links){
    const page=await (await get(link)).text();
    assert.match(page,/play\(token=>mount/);
    const kind=new URL(link,'https://example.test').searchParams.get('game');
    if(!kind)continue;
    const key=roomKey(kind);
    assert.notEqual(key,'qp-ambiance');
    keys.add(key);
    const response=await get('/api/party',{method:'POST',headers:{authorization:'Bearer host-'+kind,'content-type':'application/json'},
      body:JSON.stringify({type:'create',kind,name:'Luc'})});
    assert.equal(response.status,201);
    assert.equal((await response.json()).state.kind,kind);
  }
  assert.equal(keys.size,5);
  assert.equal(roomKey('constructor'),'qp-ambiance');
});

import {inviteImage} from './room-invite.mjs';
test('Affichette permanente, origine configurée sans jeton ni salle, QR stable et imprimable',async t=>{
  const get=await fixture(t,web,[],'https://bar.example');
  const res=await get('/bar/alpha/qr?code=123456',{headers:{'x-forwarded-host':'other.example',authorization:'Bearer private-token'}});
  assert.equal(res.status,200);
  assert.match(res.headers.get('content-security-policy'),/default-src 'none'/);
  const html=await res.text();
  assert.ok(html.includes(inviteImage('https://bar.example/bar/alpha')));
  assert.ok(html.includes('href="https://bar.example/bar/alpha"'));
  assert.match(html,/@media print/);
  assert.doesNotMatch(html,/123456|private-token|other\.example|web-key|<script/);
  assert.equal(await (await get('/bar/alpha/qr')).text(),html);
  assert.equal((await get('/bar/beta/qr')).status,404);
  assert.equal((await get('/bar/alpha/qr',{method:'POST'})).status,405);
});

test('Le menu reste accessible sans origine ou si son adresse dépasse la capacité du QR',async t=>{
  const local=await fixture(t,web);
  assert.equal((await local('/bar/alpha/qr')).status,503);
  const id='a'.repeat(80);
  const long=await fixture(t,web,[],'https://bar.example',id);
  assert.equal((await long('/bar/'+id+'/qr')).status,422);
  assert.equal((await long('/bar/'+id)).status,200);
});

import {copyControl} from '../js/bar-auth.mjs';

test('Invitation des six jeux, copie volontaire et sélection manuelle en cas de refus',async t=>{
  const get=await fixture(t,web);
  for(const path of ['/ambiance.html','/comptoir.html']){
    const html=await (await get(path)).text();
    assert.match(html,/import \{play,copyControl,nicknameControl\}/);
    assert.match(html,/mount\(token,(renderNew,)?copyControl,nicknameControl\)/);
  }
  const writes=[],nodes=[];
  const field={value:'https://quiz.example/ambiance.html#123456',focus(){this.focused=true;},select(){this.selected=true;}};
  function add(tag,textContent){
    const node={tag,textContent,isConnected:true,setAttribute(key,val){this[key]=val;}};
    nodes.push(node);
    return node;
  }
  const doc={hidden:false};
  const clipboard={async writeText(value){writes.push(value);}};
  copyControl(add,{},field,{document:doc,navigator:{clipboard}});
  const [copy,status]=nodes;
  assert.equal(status.role,'status');
  assert.equal(writes.length,0);
  await copy.onclick();
  assert.deepEqual(writes,[field.value]);
  assert.match(status.textContent,/Lien copié/);
  doc.hidden=true;
  await copy.onclick();
  doc.hidden=false;
  copy.isConnected=false;
  await copy.onclick();
  assert.equal(writes.length,1);
  copy.isConnected=true;
  clipboard.writeText=async()=>{throw Error('refus');};
  await copy.onclick();
  assert.ok(field.selected&&field.focused);
  assert.match(status.textContent,/sélectionné/);
  assert.equal(copy.disabled,false);
});

for(const kind of ['comptoir','a-cote','grand-bluff','qui-de-nous','dilemme','red-flag']){
  test('Le pseudo appartient au membre et reste fixe dès le lancement · '+kind,async t=>{
    const get=await fixture(t,web);
    const path=kind==='comptoir'?'/api/comptoir':'/api/party';
    async function post(uid,body,status=200){
      const response=await get(path,{method:'POST',headers:{authorization:'Bearer '+uid,
        'content-type':'application/json'},body:JSON.stringify(body)});
      assert.equal(response.status,status);
      const data=await response.json();
      if(status===403)assert.deepEqual(data,{});
      return data;
    }
    await post('owner',{type:'create',kind,name:'\u200B\uFE0F'},403);
    const {state,code}=await post('owner',{type:'create',kind,name:'Élo'},201);
    await post('B',{type:'join',code,name:'É\u200Blo'},403);
    await post('B',{type:'join',code,name:'\u2800'},403);
    for(const name of ['B','C','D'])await post(name,{type:'join',code,name});
    await post('guest',{type:'join',code,name:'Élo'},403);
    let suggest;
    const field={value:'Élo'};
    nicknameControl(field,(_,action)=>{suggest=action;},{},()=>0);
    suggest();
    assert.equal((await post('guest',{type:'join',code,name:field.value})).myName,field.value);
    await post('guest',{type:'leave',code});
    const rename={type:'rename',name:' Bob ',code,uid:'owner',host:true};
    await post('outsider',rename,403);
    for(const name of ['  ','e\u0301LO','x'.repeat(31),null,'Él\u200Do','\u0301','\u202Eabc','Éｌo'])
      await post('B',{...rename,name},403);
    const emoji='👩‍🎤';
    assert.equal((await post('B',{...rename,name:emoji})).myName,emoji);
    const changed=await post('B',rename);
    assert.equal(changed.myName,'Bob');
    assert.equal(changed.host,false);
    assert.equal(changed.expiresAt,state.expiresAt);
    assert.deepEqual(changed.names,['Élo','Bob','C','D']);
    const host=await post('owner',{...rename,name:'Élodie'});
    assert.equal(host.host,true);
    assert.equal(host.myName,'Élodie');
    assert.deepEqual(host.names,['Élodie','Bob','C','D']);
    await post('owner',{type:'start',code});
    await post('B',{...rename,name:'Robert'},403);
    const playing=await post('B',{type:'liveState',code});
    if(kind==='red-flag')assert.equal(playing.names,undefined);
    else assert.ok(playing.names.includes('Bob'));
    assert.equal(playing.myName,undefined);
  });
}

test('Partage mobile volontaire du seul lien invité, annulation et copie de secours',async()=>{
  for(const path of ['comptoir','ambiance']){
    const nodes=[],sent=[],copies=[];
    function add(tag,textContent){
      const node={tag,textContent,isConnected:true,setAttribute(){}};
      nodes.push(node);
      return node;
    }
    const field={value:'https://quiz.example/'+path+'.html#123456'};
    const env={document:{hidden:false},location:{href:'https://quiz.example/secret'},
      navigator:{clipboard:{writeText:url=>copies.push(url)}}};
    copyControl(add,{},field,env);
    assert.equal(nodes.length,3);
    nodes.length=0;
    env.navigator.share=async data=>sent.push(data);
    copyControl(add,{},field,env);
    const [copy,status,share]=nodes;
    assert.equal(sent.length,0);
    env.document.hidden=true;
    await share.onclick();
    env.document.hidden=false;
    share.isConnected=false;
    await share.onclick();
    share.isConnected=true;
    await Promise.all([share.onclick(),share.onclick()]);
    assert.deepEqual(sent,[{url:field.value}]);
    env.navigator.share=async()=>{throw new DOMException('Annulé','AbortError');};
    await share.onclick();
    assert.equal(status.textContent,'');
    assert.deepEqual(copies,[]);
    env.navigator.share=async()=>{throw Error('refus');};
    await share.onclick();
    assert.match(status.textContent,/Copier le lien/);
    assert.equal(share.disabled,false);
    await copy.onclick();
    assert.deepEqual(copies,[field.value]);
  }
});

import {nicknameControl} from '../js/bar-auth.mjs';
import {playerName} from './player-name.mjs';

test('Six jeux · cent pseudos locaux valides sans inscription',async t=>{
  const get=await fixture(t,web);
  for(const path of ['/ambiance.html','/comptoir.html']){
    const html=await (await get(path)).text();
    assert.match(html,/mount\(token,.*copyControl,nicknameControl\)/);
  }
  const names=new Set();
  for(let i=0;i<100;i++){
    const field={value:'Alice'},notice={};
    let click;
    nicknameControl(field,(label,action)=>{
      assert.equal(label,'Proposer un pseudo');
      click=action;
    },notice,()=>(i+0.5)/100);
    assert.equal(field.value,'Alice');
    click();
    const first=playerName(field.value,'a',[]);
    names.add(first);
    click();
    assert.notEqual(first,field.value);
  }
  assert.equal(names.size,100);
});

test('Invitation · copier uniquement les chiffres, zéro initial et sélection manuelle',async()=>{
  for(const path of ['ambiance','comptoir']){
    const nodes=[],writes=[];
    const field={value:'https://quiz.example/'+path+'.html#012345',focus(){this.focused=true;},
      setSelectionRange(start,end){this.selected=this.value.slice(start,end);}};
    const env={document:{hidden:false},navigator:{clipboard:{writeText:value=>writes.push(value)}}};
    copyControl((tag,textContent)=>{
      const node={tag,textContent,isConnected:true,setAttribute(){}};
      nodes.push(node);
      return node;
    },{},field,env);
    const [copy,status,digits]=nodes;
    assert.equal(digits.textContent,'Copier les 6 chiffres');
    assert.deepEqual(writes,[]);
    await Promise.all([digits.onclick(),digits.onclick(),copy.onclick()]);
    assert.deepEqual(writes,['012345']);
    assert.match(status.textContent,/Code copié/);
    env.document.hidden=true;
    await digits.onclick();
    env.document.hidden=false;
    digits.isConnected=false;
    await digits.onclick();
    assert.deepEqual(writes,['012345']);
    digits.isConnected=true;
    delete env.navigator.clipboard;
    await digits.onclick();
    assert.ok(field.focused);
    assert.equal(field.selected,'012345');
    assert.match(status.textContent,/sélectionnés/);
    assert.equal(copy.disabled,false);
  }
});

test('Quiz classique · entrée joueur facultative distincte des six jeux et des codes de salle',async t=>{
  const address='https://quiz.example/quizplanet/play.html';
  const get=await fixture(t,web,[],'https://bar.example','alpha',address);
  for(const path of ['/','/bar/alpha','/bar.html?code=012345']){
    const html=await (await get(path)).text();
    assert.equal(html.match(/<details class="game"/g).length,7);
    assert.equal(html.match(/data-game="/g).length,6);
    assert.ok(html.includes('href="'+address+'" rel="noreferrer"'));
    assert.doesNotMatch(html,/012345|host\.html|admin\.html/);
  }
  const plain=await fixture(t,web);
  assert.doesNotMatch(await (await plain('/')).text(),/id="classic-quiz"/);
  assert.equal((await get('/js/questions-v2.js')).status,404);
  const access={venueId:'alpha'};
  for(const quizPlayerUrl of ['http://quiz.example/play.html','https://user:pass@quiz.example/play.html',
    'https://bar.example/play.html','https://quiz.example/admin.html',address+'?code=123456',
    address+'#123456','https://bad"host.example/play.html','https://quiz.example/%22/play.html','https://quiz.example/../play.html']){
    assert.throws(()=>barHttp({access,publicOrigin:'https://bar.example',quizPlayerUrl}),/BAR_QUIZ_PLAYER_URL/);
  }
});
