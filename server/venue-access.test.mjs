import test from 'node:test';
import assert from 'node:assert/strict';
import {menuLink,venueSession} from './venue-access.mjs';

const config={venueId:'alpha',sessionId:'one',wifiIPs:['192.0.2.10'],
  zone:{lat:45,lon:-1,radiusM:50},ttlMs:60000};
const wifi={peerIP:'192.0.2.10'};
const gps={fix:{lat:45.0001,lon:-1,accuracyM:12}};
const local=['create','join','start','play','liveState','answer','clue','vote','redeem'];
const can=(s,a)=>s.allows(a,'alpha','one');

test('QR permanent sans secret, sans jeton ni autorisation de jouer',()=>{
  const url=menuLink('https://example.org/?token=test#secret','alpha');
  assert.equal(url,'https://example.org/bar/alpha');
  assert.throws(()=>menuLink('https://example.org','../beta'));
  assert.throws(()=>menuLink('http://example.org','alpha'));
  const s=venueSession(config);
  assert.equal(s.check({url,wifi:true,verified:true}),false);
  for(const a of local) assert.equal(can(s,a),false);
  for(const a of ['menu','profile','statistics','rankings','events','venues','rewards'])
    assert.equal(can(s,a),true);
});

test('réseau reconnu ou position précise suffisent indépendamment',()=>{
  for(const evidence of [wifi,gps]){
    const s=venueSession(config);
    assert.ok(s.check(evidence));
    for(const a of local)assert.ok(can(s,a));
    assert.equal(can(s,'admin'),false);
    assert.equal(s.allows('join','beta','one'),false);
    assert.equal(s.allows('join','alpha','two'),false);
    assert.equal(can(venueSession(config),'join'),false);
  }
});

test('expiration exacte, renouvellement et perte de présence',()=>{
  let t=100;
  const s=venueSession({...config,clock:()=>t});
  s.check(wifi);
  t+=59999;
  assert.ok(can(s,'vote'));
  t++;
  assert.equal(can(s,'liveState'),false);
  assert.ok(can(s,'rewards'));
  assert.ok(s.check(gps));
  assert.ok(can(s,'play'));
  assert.equal(s.check({peerIP:'192.0.2.11'}),false);
  assert.equal(can(s,'redeem'),false);
});

test('position hors zone, imprécise ou invalide et configuration absente',()=>{
  const s=venueSession(config);
  for(const patch of [{lat:46},{accuracyM:45},{accuracyM:-1},{lat:NaN},{lon:181},{lat:'45'}])
    assert.equal(s.check({fix:{...gps.fix,...patch}}),false);
  assert.equal(venueSession({...config,zone:null,wifiIPs:[]}).check({...gps,...wifi}),false);
  assert.throws(()=>venueSession({...config,ttlMs:0}));
});
