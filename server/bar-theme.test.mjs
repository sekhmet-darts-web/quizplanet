import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {barTheme,themeRenderer} from './bar-theme.mjs';
import {barSettings} from './bar-start.mjs';
import {barHttp} from './bar-http.mjs';

const env={BAR_OWNER_UID:'owner',BAR_VENUE_ID:'alpha',BAR_PUBLIC_ORIGIN:'https://example.test',
  FIREBASE_WEB_API_KEY:'abc',FIREBASE_WEB_APP_ID:'def',BAR_TLS_KEY:'/key',BAR_TLS_CERT:'/cert'};

test('Thème Sekhmet par défaut et personnalisation partielle du lieu',()=>{
  const base=barSettings(env).options.venueTheme;
  assert.deepEqual(base,{name:'Sekhmet',city:'Rochefort',background:'#081921',panel:'#102B34',
    gold:'#F3CA7A',jade:'#71DBCB',egypt:true});
  const changes={name:'Les Copains',city:'Nantes',egypt:false};
  const custom=barSettings({...env,BAR_THEME_JSON:JSON.stringify(changes)}).options.venueTheme;
  assert.deepEqual(custom,{...base,...changes});
  assert.deepEqual(barTheme(),base);
});

test('Les erreurs de thème sont détectées avant le démarrage du serveur',()=>{
  for(const json of ['{','null','[]','{"__proto__":{}}','{"egypt":"false"}','{"name":""}',
    '{"city":"  "}','{"panel":"#FFF"}','{"panel":"#ffffff"}','{"jade":"#111111"}',
    '{"background":"#666666","gold":"#bbbbbb"}','{"gold":"#fff000}</style><script>"}'])
    assert.throws(()=>barSettings({...env,BAR_THEME_JSON:json}),/BAR_THEME_JSON invalide/);
  assert.throws(()=>themeRenderer({city:'X'.repeat(81)}));
  assert.throws(()=>themeRenderer({background:'url(https://example.com)'}));
});

test('Les balises, les guillemets et les motifs de remplacement restent du texte',()=>{
  const render=themeRenderer({name:'<script>"$&"</script>',city:"L'Île & Co"});
  const html=render('<span data-venue>Sekhmet</span><span data-city>Rochefort</span><span data-venue>Sekhmet</span>');
  const escaped='<span data-venue>&lt;script&gt;&quot;$&amp;&quot;&lt;/script&gt;</span>';
  assert.equal(html,escaped+'<span data-city>L&#39;Île &amp; Co</span>'+escaped);
});

test('Le menu et les deux pages mobiles partagent le thème et le CSS sans exposer la configuration',async t=>{
  const venueTheme={name:'Le 17',city:'Nantes',egypt:false,background:'#100022',panel:'#120721',
    gold:'#ffcc88',jade:'#bbffff'};
  const options=barSettings({...env,BAR_THEME_JSON:JSON.stringify(venueTheme)}).options;
  const server=createServer(barHttp({...options,adminAuth:{verifyIdToken(){throw Error();}}}));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const get=path=>fetch('http://127.0.0.1:'+server.address().port+path);
  for(const path of ['/bar/alpha','/ambiance.html','/comptoir.html']){
    const res=await get(path);
    assert.equal(res.status,200);
    const html=await res.text();
    for(const fragment of ['data-egypt="false"','<span data-venue>Le 17</span>',
      '<span data-city>Nantes</span>','--bg:#100022;--panel:#120721;--gold:#ffcc88;--jade:#bbffff'])
      assert.ok(html.includes(fragment),path+' '+fragment);
    assert.doesNotMatch(html,/<!--palette-->/);
  }
  const css=await get('/venue.css');
  assert.equal(css.status,200);
  assert.match(css.headers.get('content-type'),/^text\/css/);
  assert.deepEqual(await (await get('/api/client-config')).json(),options.firebaseConfig);
  assert.equal((await get('/server/bar-theme.mjs')).status,404);
});
