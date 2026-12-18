import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {RoomStore} from './room-store.mjs';
import {comptoirHttp} from './comptoir-http.mjs';

// Minimal DOM, separate contexts and a real loopback HTTP request per action.
const source=readFileSync(new URL('../js/comptoir-mobile.mjs',import.meta.url),'utf8');
class Element {
  constructor(tag){this.tag=tag;this.children=[];}
  append(child){this.children.push(child);}
  replaceChildren(){this.children=[];}
  add(option){(this.options??=[]).push(option.value);if(option.selected)this.value=option.value;}
  all(){return [this,...this.children.flatMap(n=>n.all())];}
  querySelector(tag){return this.all().find(n=>n.tag===tag);}
  reportValidity(){return !!this.value;}
}
function phone(uid,url,storage=new Map(),hash='',transport=fetch){
  const nodes={'#play':new Element(),'#notice':new Element(),'#room':new Element()};
  const all=()=>nodes['#play'].all();
  const button=text=>all().find(n=>n.tag==='button'&&n.textContent===text);
  const timers=new Map(),events={};
  const document={querySelector:q=>nodes[q],createElement:t=>new Element(t),
    addEventListener(type,fn){this[type]=fn;}};
  let work;
  const ctx={document,location:{hash,origin:"https://quiz.example"},history:{replaceState(){}},window:{prompt:()=> 'Béatrice',confirm:()=>true,addEventListener(type,fn){events[type]=fn;}},
    Option:class{constructor(label,value,_,selected){Object.assign(this,{value,selected});}},
    sessionStorage:{removeItem:k=>storage.delete(k),getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    setInterval(){},setTimeout(fn,ms){timers.set(fn,ms);return fn;},clearTimeout(fn){timers.delete(fn);},
    AbortSignal,fetch:(path,opt)=>transport(url+path,opt),getToken:async()=>uid,
    record:p=>{work=p;}};
  runInNewContext(source.replace('export function mount','function mount')
    .replace('async function send(command){','function send(c){const task=request(c);record(task);return task;} async function request(command){')+
    '\nmount(getToken);',ctx);
  return {events,inputs:()=>all().filter(n=>n.tag==="input"),storage,document,button,inviteLink:()=>all().find(n=>n.readOnly)?.value,polling:()=>[...timers.values()].includes(1500),settings:()=>all().filter(n=>n.tag==="select"),pin:()=>all().filter(n=>n.tag==="input")[1]?.value,ready:()=>work,
    text:()=>all().map(n=>n.textContent).join(' '),
    async poll(ms=1500){const fn=[...timers].find(([,delay])=>delay===ms)?.[0];assert.ok(fn);fn();await work;},
    async click(label){const b=button(label);assert.ok(b&&!b.disabled,label);b.onclick();await work;
      assert.equal(nodes['#notice'].textContent,'');},
    async enter(code){const inputs=all().filter(n=>n.tag==='input');inputs[0].value=uid;inputs[1].value=code;
      await this.click(code?'Rejoindre':'Créer une table');}
  };
}

test('quatre clients mobiles simulés, reconnexion, spectateur et victoire sans TV',async t=>{
  let now=Date.now();
  const store=new RoomStore(),aud='quizplanet-6cc60';
  const server=createServer(comptoirHttp({store,publicOrigin:'https://quiz.example',clock:()=>now,access:{ownerUid:'a',venueId:'local'},
    choosePair:()=>['Guitare','Ukulélé'],
    adminAuth:{async verifyIdToken(uid){return {uid,aud,iss:'https://securetoken.google.com/'+aud}}}}));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const url='http://127.0.0.1:'+server.address().port;
  const clients={};
  for(const uid of 'abcd'){
    const p=clients[uid]=phone(uid,url);
    await p.enter(store.codes()[0]);
  }
  const game=()=>store.read(store.codes()[0]).game;
  await clients.a.poll();
  await clients.a.click('Afficher mon QR code');
  assert.equal(clients.a.inviteLink(),'https://quiz.example/comptoir.html#'+store.codes()[0]);
  assert.ok(!clients.b.button('Afficher mon QR code'));
  await clients.b.click('Je suis prêt');
  await clients.a.poll();
  assert.match(clients.a.text(),/Prêts à jouer · 1 \/ 4/);
  assert.equal(clients.a.inviteLink(),'https://quiz.example/comptoir.html#'+store.codes()[0]);
  for(const uid of 'acd')await clients[uid].click('Je suis prêt');
  await clients.a.poll();
  assert.match(clients.a.text(),/Tout le monde est prêt/);
  await clients.b.click('Je ne suis plus prêt');
  assert.match(clients.b.text(),/Prêts à jouer · 3 \/ 4/);
  await clients.a.click('Verrouiller les inscriptions');
  assert.equal(clients.a.inviteLink(),undefined);
  assert.ok(!clients.a.button('Afficher mon QR code'));
  await clients.b.poll();
  assert.match(clients.b.text(),/Inscriptions fermées/);
  assert.ok(!clients.b.button('Rouvrir les inscriptions'));
  await clients.a.click('Rouvrir les inscriptions');
  await clients.a.click('Afficher mon QR code');
  await clients.a.click('Masquer mon QR code');
  assert.equal(clients.a.inviteLink(),undefined);
  assert.ok(!clients.a.text().includes('https://'));
  await clients.a.click('Lancer la partie');
  assert.equal(game().round.seconds,30);
  assert.equal(game().round.seats.filter(s=>s.card.role==='Client bourré').length,1);
  assert.equal(clients.b.settings().length,0);
  const secret=game().round.seats.find(s=>s.uid==='a').card.word??'Inconnu du comptoir · improvise !';
  assert.ok(!clients.a.text().includes(secret));
  await clients.a.click('Voir ma carte');
  assert.ok(clients.a.text().includes(secret));
  clients.a.document.hidden=true;
  clients.a.document.visibilitychange();
  assert.ok(!clients.a.text().includes(secret));
  clients.a.document.hidden=false;
  clients.a.document.visibilitychange();
  await clients.a.ready();
  for(const role of ['Client bourré','Inconnu du comptoir']){
    const seats=game().round.seats;
    for(const {uid} of seats){
      await clients[uid].poll();
      await clients[uid].click('Indice donné');
    }
    const target=seats.find(s=>s.card.role===role).uid;
    for(const [i,{uid}] of seats.entries()){
      const p=clients[uid];
      await p.poll();
      assert.ok(!p.button(uid));
      await p.click(uid===target?seats[(i+1)%seats.length].uid:target);
      if(!i){
        clients[uid]=phone(uid,url,p.storage);
        await clients[uid].ready();
        assert.match(clients[uid].text(),/Vote enregistré/);
      }
    }
    if(role==='Client bourré'){
      now+=8000;
      await clients[target].poll();
      assert.match(clients[target].text(),/Spectateur/);
      assert.ok(!clients[target].button('Voir ma carte'));
    }
  }
  for(const p of Object.values(clients)){
    if(!p.text().includes('Victoire'))await p.poll();
    assert.match(p.text(),/Victoire · Pilier de bar/);
    assert.deepEqual([...p.storage.values()],store.codes());
  }
  const old=store.codes()[0];
  const replay='Nouvelle table pour la revanche';
  assert.ok(!clients.b.button(replay));
  now+=30000;
  await clients.a.click(replay);
  assert.equal(store.codes().length,2);
  assert.notEqual(clients.a.storage.get('qp-comptoir'),old);
  assert.equal(clients.b.storage.get('qp-comptoir'),old);
  assert.ok(clients.a.button('Afficher mon QR code'));
  assert.match(clients.a.text(),/1 à table/);
  assert.doesNotMatch(clients.a.text(),/Guitare|Ukulélé/);
});

test('une nouvelle invitation préremplit le code sans rejoindre ni écraser la table précédente',()=>{
  const storage=new Map([['qp-comptoir','111111']]);
  const p=phone('a','https://quiz.example',storage,'#222222');
  assert.equal(p.pin(),'222222');
  assert.equal(p.ready(),undefined);
  assert.equal(storage.get('qp-comptoir'),'111111');
});

for(const failure of ['network',401,403,429,503]){
  test('carte verrouillée après '+failure+' et reprise en lecture seule',async()=>{
    const calls=[];
    const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async(_,opts)=>{
      calls.push(JSON.parse(opts.body).type);
      if(calls.length===2){
        if(failure==='network')throw Error('offline');
        return new Response('{}',{status:failure});
      }
      return Response.json({phase:'indices',seat:0,speaker:0,roundNumber:1,names:['A','B','C','D'],word:'Carafe'});
    });
    await p.ready();
    await p.click('Voir ma carte');
    assert.match(p.text(),/Carafe/);
    p.button('Indice donné').onclick();
    await p.ready();
    assert.doesNotMatch(p.text(),/Carafe|Voir ma carte|Indice donné/);
    await p.poll(failure===429?60000:4000);
    assert.ok(p.button('Voir ma carte'));
    assert.doesNotMatch(p.text(),/Carafe/);
    assert.deepEqual(calls,['liveState','clue','liveState']);
  });
}

test('la perte de droits lors de la lecture efface le QR et arrête les tentatives automatiques',async()=>{
  let n=0;
  const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async()=>{
    n++;
    if(n===1)return Response.json({phase:'lobby',host:true,remote:true,canInvite:true,names:['A']});
    if(n===2)return Response.json({image:'data:image/svg+xml;base64,',link:'https://quiz.example/comptoir.html#123456'});
    return new Response('{}',{status:403});
  });
  await p.ready();
  await p.click('Afficher mon QR code');
  assert.match(p.text(),/123456/);
  await p.poll();
  assert.doesNotMatch(p.text(),/123456|QR code/);
  assert.ok(p.button('Réessayer'));
  await assert.rejects(p.poll(4000));
  assert.equal(n,3);
});

test('l’hôte ajuste les Clients bourrés selon la taille de la table et garde les réglages',async()=>{
  let size=4,command;
  const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async(_,opts)=>{
    command=JSON.parse(opts.body);
    return Response.json({phase:'lobby',host:true,names:Array.from({length:size},(_,i)=>'J'+i)});
  });
  await p.ready();
  const adjust=(field,value)=>{field.value=value;field.onchange();};
  assert.deepEqual(p.settings()[1].options,['1']);
  assert.ok(p.settings()[1].disabled);
  adjust(p.settings()[0],'45');
  size=6;
  await p.poll();
  assert.deepEqual(p.settings()[1].options,['1','2']);
  assert.equal(p.settings()[1].disabled,false);
  adjust(p.settings()[1],'2');
  size=7;
  await p.poll();
  assert.deepEqual(p.settings()[1].options,['1','2']);
  size=8;
  await p.poll();
  assert.deepEqual(p.settings()[1].options,['1','2','3']);
  assert.deepEqual(p.settings().map(f=>f.value),['45','2']);
  await p.click('Lancer la partie');
  assert.deepEqual(command,{code:'123456',type:'start',seconds:45,tipsy:2});
});

test('progression, carte privée au changement de focus et départage',async()=>{
  const base={roundNumber:2,names:['Lou','Jo','Ange','Kim'],seat:1,word:'Carafe'};
  let view={...base,phase:'indices',speaker:0,deadline:null};
  const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async()=>Response.json(view));
  await p.ready();
  assert.match(p.text(),/Indice 1 sur 4 · Temps libre/);
  assert.match(p.text(),/tu passes juste après/);
  assert.doesNotMatch(p.text(),/Carafe|Client bourré|Pilier de bar/);
  await p.click('Voir ma carte');
  p.button('Carafe').onblur();
  assert.doesNotMatch(p.text(),/Carafe/);
  await p.click('Voir ma carte');
  await p.poll(4500);
  assert.doesNotMatch(p.text(),/Carafe/);
  view={...base,phase:'vote',ballot:2,candidates:[0,2],received:1,voteDeadline:Date.now()+30000};
  await p.poll();
  assert.match(p.text(),/Départage.*1 \/ 4 votes.*ex æquo/);
  assert.ok(p.button('Lou')&&p.button('Ange')&&!p.button('Kim'));
  view={...base,phase:'verdict',eliminated:null,noQuorum:true,totals:[],resumeAt:Date.now()+8000};
  await p.poll();
  assert.match(p.text(),/Pas assez de votes.*Personne ne sort/);
  assert.doesNotMatch(p.text(),/Carafe|Voir ma carte/);
});

test('Sur téléphone, départ et fermeture effacent le code et arrêtent le suivi du salon',async t=>{
  const store=new RoomStore(),aud='quizplanet-6cc60';
  const server=createServer(comptoirHttp({store,access:{ownerUid:'a',venueId:'local'},
    adminAuth:{async verifyIdToken(uid){return {uid,aud,iss:'https://securetoken.google.com/'+aud}}}}));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const url='http://127.0.0.1:'+server.address().port;
  const host=phone('a',url);
  await host.enter();
  const [code]=store.codes();
  const guest=phone('b',url,new Map(),'#'+code);
  await guest.enter(code);
  assert.ok(!guest.button('Annuler la table'));
  await guest.click('Modifier mon pseudo');
  assert.match(guest.text(),/Béatrice/);
  guest.button('Quitter la table').onclick();
  await guest.ready();
  assert.equal(guest.storage.size,0);
  assert.ok(!guest.pin());
  await guest.enter(code);
  host.button('Annuler la table').onclick();
  await host.ready();
  await guest.poll();
  for(const client of [guest,host]){
    assert.equal(client.storage.size,0);
    assert.ok(client.button('Créer une table'));
    assert.ok(!client.text().includes(code));
    assert.equal(client.polling(),false);
  }
});

test('Le partage refuse un lien hors de la table ou une image externe',async()=>{
  const link='https://quiz.example/comptoir.html#123456';
  const image='data:image/svg+xml;base64,PHN2Zy8+';
  for(const payload of [{link:link+'7',image},{link:link.replace('quiz','autre'),image},
    {link,image:'https://quiz.example/qr.svg'}]){
    const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async(_,opts)=>
      Response.json(JSON.parse(opts.body).type==='invite'?payload:
        {phase:'lobby',host:true,remote:true,canInvite:true,names:['A']}));
    await p.ready();
    p.button('Afficher mon QR code').onclick();
    await p.ready();
    assert.equal(p.inviteLink(),undefined);
    assert.doesNotMatch(p.text(),/Masquer mon QR/);
  }
});

test('Le retour au premier plan ne dévoile pas une invitation en attente',async()=>{
  let release;
  const waiting=new Promise(resolve=>{release=resolve;});
  const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async(_,opts)=>{
    if(JSON.parse(opts.body).type==='invite'){
      await waiting;
      return Response.json({link:'https://quiz.example/comptoir.html#123456',image:'data:image/svg+xml;base64,PHN2Zy8+'});
    }
    return Response.json({phase:'lobby',host:true,remote:true,canInvite:true,names:['A']});
  });
  await p.ready();
  p.button('Afficher mon QR code').onclick();
  const request=p.ready();
  p.document.hidden=true;
  p.document.visibilitychange();
  p.document.hidden=false;
  p.document.visibilitychange();
  release();
  await request;
  assert.equal(p.inviteLink(),undefined);
  await p.poll();
  await p.click('Afficher mon QR code');
  assert.equal(p.inviteLink(),'https://quiz.example/comptoir.html#123456');
});

test('Coller un code ou une invitation locale sans rejoindre automatiquement',()=>{
  const client=phone('a','');
  const pin=client.inputs()[1];
  function paste(value){
    let intercepted=false;
    pin.onpaste({preventDefault(){intercepted=true;},clipboardData:{getData:()=>value}});
    assert.ok(intercepted);
    return pin.value;
  }
  for(const raw of ['001234','001 234','001-234',' 001 234 ','https://quiz.example/comptoir.html#001234'])
    assert.equal(paste(raw),'001234');
  for(const raw of ['0012345','00123','001abc234','https://autre.example/comptoir.html#001234',
    'https://quiz.example/autre.html#001234','https://quiz.example/comptoir.html#001234?x=1'])
    assert.equal(paste(raw),'');
  assert.equal(client.ready(),undefined);
});

test('Retour du cache sans visibilitychange · masquer le code et rafraîchir sans rejouer une commande',async()=>{
  let release;
  const calls=[];
  const p=phone('a','https://quiz.example',new Map([['qp-comptoir','123456']]),'',async(_,opts)=>{
    calls.push(JSON.parse(opts.body).type);
    const n=calls.length;
    if(n===2)await new Promise(resolve=>{release=resolve;});
    return Response.json({phase:'lobby',host:true,remote:true,canInvite:true,names:['Alice','Joueur '+n]});
  });
  await p.ready();
  const slow=p.poll();
  await new Promise(resolve=>setImmediate(resolve));
  p.events.pagehide({persisted:true});
  assert.doesNotMatch(p.text(),/123456|Alice/);
  p.events.pageshow({persisted:true});
  release();
  await slow;
  await p.ready();
  assert.match(p.text(),/Joueur 3/);
  assert.deepEqual(calls,['liveState','liveState','liveState']);
  assert.ok(p.polling());
  p.events.pagehide({persisted:true});
  p.events.pageshow({persisted:true});
  await p.ready();
  assert.match(p.text(),/Joueur 4/);
});

test('Invitation · prioriser la table reçue et pouvoir décliner sans requête',async()=>{
  const p=phone('a','https://quiz.example',new Map(),'#001234');
  assert.equal(p.button('Créer une table'),undefined);
  assert.equal(p.button('Reprendre ma table précédente'),undefined);
  assert.ok(p.button('Rejoindre'));
  assert.equal(p.pin(),'001234');
  await p.click('Ignorer cette invitation');
  assert.ok(p.button('Créer une table'));
  assert.ok(!p.pin());
  assert.equal(p.ready(),undefined);
  assert.equal(p.storage.size,0);
  assert.ok(phone('a','https://quiz.example',new Map(),'#1234567').button('Créer une table'));
});

test('Autre invitation · retrouver la table précédente en lecture seule',async()=>{
  const calls=[];
  const storage=new Map([['qp-comptoir','004321']]);
  const p=phone('a','https://quiz.example',storage,'#123456',async(_,opts)=>{
    calls.push(JSON.parse(opts.body));
    return Response.json({phase:'lobby',names:['Alice'],host:false});
  });
  assert.equal(calls.length,0);
  await p.click('Reprendre ma table précédente');
  assert.deepEqual(calls,[{type:'liveState',code:'004321'}]);
  assert.equal(storage.get('qp-comptoir'),'004321');
  assert.doesNotMatch(p.text(),/123456/);
});

test('Revanche · conserver le résultat sur coupure et remplacer le code après confirmation',async()=>{
  const storage=new Map([['qp-comptoir','123456']]);
  let attempts=0;
  const p=phone('a','https://quiz.example',storage,'',async(_,opts)=>{
    const body=JSON.parse(opts.body);
    assert.equal(body.code,'123456');
    if(body.type==='liveState')return Response.json({phase:'finished',roundNumber:2,
      result:{winner:null,reveal:[]},canRematch:true});
    assert.equal(body.type,'rematch');
    if(++attempts===1)throw Error('offline');
    return Response.json({code:'654321',state:{phase:'lobby',host:true,names:['Alice']}});
  });
  await p.ready();
  const label='Nouvelle table pour la revanche';
  p.button(label).onclick();
  await p.ready();
  assert.equal(storage.get('qp-comptoir'),'123456');
  assert.match(p.text(),/Match nul/);
  await p.click(label);
  assert.equal(storage.get('qp-comptoir'),'654321');
  assert.equal(attempts,2);
});
