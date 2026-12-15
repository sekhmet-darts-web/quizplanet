import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";const source=await readFile(new URL("../js/questions-v2.js",import.meta.url),"utf8");const {bank,categoryIndices,difficulty}=await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));test("bank structure",()=>{assert.equal(bank.length,difficulty.length);const seen=new Set();for(const [q,a,c] of bank){assert.ok(q.trim());assert.ok(!seen.has(q));seen.add(q);assert.equal(a.length,4);assert.equal(new Set(a.map(x=>x.trim().toLowerCase())).size,4);assert.ok(Number.isInteger(c)&&c>=0&&c<4);}assert.ok(difficulty.every(x=>Number.isInteger(x)&&x>=1&&x<=5));const ids=Object.values(categoryIndices).flat();assert.equal(ids.length,bank.length);assert.equal(new Set(ids).size,bank.length);assert.ok(ids.every(i=>i>=0&&i<bank.length));});
const catalogSource=await readFile(new URL("../js/question-catalog.js",import.meta.url),"utf8");
const bankUrl="data:text/javascript;base64,"+Buffer.from(source).toString("base64");
const {activeIds,archivedIds,activeCategoryIndices}=await import("data:text/javascript;base64,"+Buffer.from(catalogSource.replace("./questions-v2.js",bankUrl)).toString("base64"));
const normalize=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
test("active catalog excludes archived IDs and normalized duplicates",()=>{const archived=new Set(archivedIds);assert.equal(archived.size,archivedIds.length);assert.ok(archivedIds.every(id=>Number.isInteger(id)&&id>=0&&id<bank.length));assert.equal(activeIds.length+archived.size,bank.length);assert.ok(activeIds.every(id=>!archived.has(id)));assert.deepEqual(Object.values(activeCategoryIndices).flat().sort((a,b)=>a-b),activeIds.slice().sort((a,b)=>a-b));const seen=new Map();for(const id of activeIds){const key=normalize(bank[id][0]);assert.ok(!seen.has(key), "Duplicate active questions: "+seen.get(key)+" / "+id+" — "+bank[id][0]);seen.set(key,id);}});

import {loadPublicBank} from "./public-bank.mjs";
import {createGame,join,start,advance,publicView} from "./game-engine.mjs";
const {questions,catalog}=await loadPublicBank();
test("demo draws only active IDs and preserves archived room references",()=>{
  assert.deepEqual(catalog.map(q=>Number(q.id)).sort((a,b)=>a-b),activeIds.slice().sort((a,b)=>a-b));
  for(const {id,category,level} of catalog){
    assert.ok(activeCategoryIndices[category].includes(Number(id)));
    assert.equal(level,difficulty[id]);
  }
  for(const id of archivedIds)assert.equal(questions[id].text,bank[id][0]);
});
test("two players see verified notes only at correction, never for a pending item",()=>{
  const verified=catalog.find(q=>questions[q.id].review);
  const pending=catalog.find(q=>!questions[q.id].review);
  const {explanation,source,checkedAt}=questions[verified.id].review;
  let g=createGame({ids:[verified.id,pending.id],questions},0);
  const view=()=>publicView(g,questions);
  assert.equal(view().question,null);
  g=start(join(join(g,"a","Alice"),"b","Bob"),0);
  assert.deepEqual(Object.keys(view().question).sort(),["options","points","text"]);
  assert.ok(!JSON.stringify(view()).includes(source));
  g=advance(g,questions,g.deadline);
  assert.deepEqual(view().question.review,{explanation,source,checkedAt});
  for(const phase of ["question","result","finished"]){
    g=advance(g,questions,g.deadline);
    assert.equal(g.phase,phase);
    assert.equal(view().question?.review,undefined);
    assert.ok(!JSON.stringify(view()).includes(explanation));
  }
});
