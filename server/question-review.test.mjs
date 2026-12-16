import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const url=s=>"data:text/javascript;base64,"+Buffer.from(s).toString("base64");
const bank=url(await readFile(new URL("../js/questions-v2.js",import.meta.url),"utf8"));
const catalog=url((await readFile(new URL("../js/question-catalog.js",import.meta.url),"utf8")).replace("./questions-v2.js",bank));
const {validReview,reviewFor,reviewSummary,reviews}=await import(url((await readFile(new URL("../js/question-review.js",import.meta.url),"utf8")).replace("./questions-v2.js",bank).replace("./question-catalog.js",catalog)));
const valid={status:"verified",source:"https://example.org/reference",explanation:"Test fixture only",checkedAt:"2020-01-01"};
test("complete metadata passes structural validation",()=>assert.equal(validReview(valid),true));
test("incomplete or invalid metadata is rejected",()=>{for(const patch of [{source:""},{source:"ftp://example.org"},{explanation:" "},{checkedAt:"2020-02-30"},{checkedAt:"2999-01-01"},{status:"pending"}])assert.equal(validReview({...valid,...patch}),false);});
test("unknown IDs are rejected and unreviewed questions stay pending",()=>{assert.equal(reviewFor(-1),null);assert.ok(["pending","verified","rejected"].includes(reviewFor(0).status));const s=reviewSummary();assert.ok(s.pending>=0);assert.ok(Object.values(s).every(Number.isInteger));});

const {bank:questions}=await import(bank);
const {activeIds}=await import(catalog);
test("all review records reference existing questions and verified records are complete",()=>{for(const [id,record] of Object.entries(reviews)){assert.ok(Number.isInteger(Number(id))&&questions[Number(id)]);assert.ok(["verified","rejected","pending"].includes(record.status));if(record.status==="verified")assert.ok(validReview(record));}});
test("review totals cover the active catalog exactly",()=>assert.equal(Object.values(reviewSummary()).reduce((a,b)=>a+b,0),activeIds.length));


test("reject malformed URLs and embedded credentials without losing valid references",()=>{
  for(const source of ["https://?", "https://#", "https:///page", "https://example.org:invalid",
    "https://user:pass@example.org", "https://example.org\\page", "https://example.org/has space"]){
    assert.equal(validReview({...valid,source}),false,source);
  }
  for(const source of ["https://école.fr/article?lang=fr#section","http://example.org/a%20b"]){
    assert.equal(validReview({...valid,source}),true,source);
  }
});

test("chaque ajout actif depuis la fin du stock historique a une fiche complète",()=>{
  // 588 is the last pending ID in the historical bank on 2026-12-15.
  // Stable IDs are append-only. A missing record must not silently become pending.
  const incomplete=activeIds.filter(id=>id>=589 && !validReview(reviewFor(id)));
  assert.deepEqual(incomplete,[],"Fiches absentes ou incomplètes pour les ID "+incomplete.join(", "));
});

test('Une vérification prend effet à minuit à Paris, en hiver comme en été',t=>{
  for(const [instant,today,tomorrow] of [
    ['2026-12-15T23:15:00Z','2026-12-16','2026-12-17'],
    ['2026-06-30T22:00:00Z','2026-07-01','2026-07-02'],
    ['2026-06-30T21:59:59Z','2026-06-30','2026-07-01']
  ]){
    const stub=t.mock.method(Date,'now',()=>Date.parse(instant));
    assert.equal(validReview({...valid,checkedAt:today}),true);
    assert.equal(validReview({...valid,checkedAt:tomorrow}),false);
    stub.mock.restore();
  }
});

test('Audit 6 — les trois corrections préservent les bonnes réponses et leurs sources',()=>{
  for(const [id,answer,host] of [
    [437,'Baromètre','weather.metoffice.gov.uk'],
    [537,'Namibie','whc.unesco.org'],
    [559,'Diego Vélasquez','boletin.museodelprado.es']
  ]){
    const [,options,index]=questions[id];
    assert.equal(options[index],answer);
    assert.ok(validReview(reviewFor(id)));
    assert.equal(new URL(reviewFor(id).source).hostname,host);
  }
  assert.ok(!questions[437][1].includes('Altimètre'));
  assert.doesNotMatch(questions[537][0],/namib/i);
  assert.match(questions[559][0],/1656/);
});

test('Une source commune ne dispense pas de rédiger une explication propre à chaque question active',()=>{
  const seen=new Map();
  for(const id of activeIds){
    const record=reviewFor(id);
    if(record.status!=='verified')continue;
    const key=record.explanation.normalize('NFC').trim().toLowerCase()
      .replace(/[’‘]/gu,"'").replace(/\s+/gu,' ');
    assert.ok(!seen.has(key),'Explication répétée pour les ID '+seen.get(key)+' et '+id);
    seen.set(key,id);
  }
});
