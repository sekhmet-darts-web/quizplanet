import test from "node:test";
import assert from "node:assert/strict";
import {planRotation} from "./rotation-plan.mjs";
import {RoomStore} from "./room-store.mjs";

const now = Date.parse("2024-02-29T12:00:00Z");
const period = 15 * 86400000;
const context = (played,at=now)=>({
  now:at,publishedAt:now-period,store:new RoomStore(),
  history:{list:()=>[{sessionId:"s",appearances:played.map(questionId=>({questionId,at:now-1}))}]}
});
const catalog = Array.from({length:10},(_,id)=>({
  id,category:[4,5,8].includes(id)?"Cinéma":"Sport",level:id===9?2:1,archived:id>=6
}));
const review = {status:"verified",checkedAt:"2023-01-01",source:"https://example.org/test",explanation:"Fixture"};
for(const q of catalog)if(q.archived)Object.assign(q,{review,withdrawnAt:null});
const withReserve = patch=>catalog.map(q=>q.id===6?{...q,...patch}:q);

test("incomplete period and unused catalog never produce changes",()=>{
  assert.equal(planRotation(catalog,[],context([1],now-1)),null);
  const plan=planRotation(catalog,[],context([]));
  assert.equal(plan.status,"empty");
  assert.deepEqual(plan.changes,[]);
});

test("one missing replacement blocks even fully stocked groups",()=>{
  const plan=planRotation(catalog,[6,8,9],context([0,1,4]));
  assert.equal(plan.status,"blocked");
  assert.deepEqual(plan.changes,[]);
  assert.deepEqual(plan.shortages,[{category:"Sport",level:1,needed:2,available:1,missing:1}]);
});

test("exact match, editorial order, played questions only and 50 percent cap",()=>{
  const before=structuredClone(catalog);
  const plan=planRotation(catalog,[7,"6",8],context([0,1,2,3,5,7]));
  assert.equal(plan.status,"ready");
  assert.deepEqual(plan.changes.map(x=>[x.remove,x.add]),[[0,7],[1,6],[5,8]]);
  assert.deepEqual(catalog,before);
});

test("no active, unknown, undocumented, future or wrong group replacements",()=>{
  for(const id of [0,99,8,9]){
    assert.equal(planRotation(catalog,[id],context([1])).status,"blocked");
  }
  for(const patch of [{review:undefined},{withdrawnAt:undefined},{withdrawnAt:"2020-01-01"},
    ...[{status:"pending"},{status:"rejected"},{explanation:" "},{source:"bad"},{checkedAt:"2024-03-01"}]
      .map(change=>({review:{...review,...change}}))]){
    assert.equal(planRotation(withReserve(patch),[6],context([1])).status,"blocked");
  }
});

test("six calendar months including leap day, to the millisecond",()=>{
  const withdrawnAt=Date.parse("2023-08-31T12:00:00Z");
  for(const [delta,status] of [[1,"blocked"],[0,"ready"],[-1,"ready"]]){
    const items=withReserve({withdrawnAt:withdrawnAt+delta});
    assert.equal(planRotation(items,[6],context([1])).status,status);
  }
});

test("numeric and string aliases cannot inflate reserve or catalog",()=>{
  assert.throws(()=>planRotation(catalog,[6,"6"],context([1])),/Duplicate reserve/);
  assert.throws(()=>planRotation([...catalog,{...catalog[1],id:"1"}],[],context([1])),/Duplicate catalog/);
});

test("an older month with 31 days ends on the last day of a short target month",()=>{
  const at=Date.parse("2025-02-28T08:30:00Z");
  const cycle={...context([1]),publishedAt:at-period,now:at,
    history:{list:()=>[{sessionId:"s",appearances:[{questionId:1,at:at-1}]}]}};
  const items=withReserve({withdrawnAt:Date.parse("2024-08-31T08:30:00Z")});
  assert.equal(planRotation(items,[6],cycle).status,"ready");
  assert.throws(()=>planRotation(withReserve({level:6}),[6],cycle),/Invalid category or level/);
});
