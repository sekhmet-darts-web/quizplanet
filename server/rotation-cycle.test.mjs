import test from "node:test";
import assert from "node:assert/strict";
import {rotationPreview, completedRotationPreview} from "./rotation.mjs";
import {RoomController} from "./room-controller.mjs";
import {RoomStore} from "./room-store.mjs";
import {HistoryStore} from "./history-store.mjs";
import {activeCategoryIndices, rotationCandidates, activeIds} from "../js/question-catalog.js";
import {difficulty} from "../js/questions-v2.js";

const start = Date.parse("2026-03-20T14:37:00Z");
const span = 15 * 86400000;
const end = start + span;
const catalog = [0,2,10,14].map(id=>({id,category:"Sport",level:1}));
const entry = (questionId,at,index=0)=>({questionId,at,index});
const report = (now,records=[])=>completedRotationPreview(catalog,{
  publishedAt:start,now,history:{list:()=>records},store:new RoomStore()
});

test("no invented anchor or partial cycle",()=>{
  assert.equal(report(end-1),null);
  assert.throws(()=>completedRotationPreview(catalog,{now:end}),RangeError);
  assert.throws(()=>report(NaN),RangeError);
  assert.deepEqual(report(end).groups[0].candidates,[]);
});

test("adjacent UTC windows share no launch, even when the report runs late",()=>{
  const records=[{sessionId:"s",appearances:[
    entry(0,start-1),entry(2,start),entry(10,end-1),entry(14,end)
  ]}];
  const first=report(end+span-1,records);
  assert.deepEqual([first.from,first.until],[start,end]);
  assert.deepEqual(first.groups[0].candidates,[{id:2,appearances:1},{id:10,appearances:1}]);
  const second=report(end+span,records);
  assert.deepEqual([second.from,second.until],[end,end+span]);
  assert.deepEqual(second.groups[0].candidates,[{id:14,appearances:1}]);
});

test("one launch per session and question, regardless of index, replay or ID serialization",()=>{
  const records=[
    {sessionId:"a",appearances:[entry(0,start),entry("0",start,1),entry(2,start)]},
    {sessionId:"a",appearances:[entry(0,start,3)]},
    {sessionId:"b",appearances:[entry("2",start)]},
    {appearances:[entry(10,start)]},
    {sessionId:"c",appearances:[entry(14,NaN),entry(14,undefined),entry(14,String(start))]}
  ];
  const expected=[{id:2,appearances:2},{id:0,appearances:1}];
  assert.deepEqual(report(end,records).groups[0].candidates,expected);
  assert.deepEqual(rotationPreview(catalog,records,start)[0].candidates,expected);
});

test("live room crossing a boundary gives the same preview after archival and cleanup",()=>{
  let now=end-1000;
  const store=new RoomStore(),history=new HistoryStore();
  const questions=Object.fromEntries(catalog.map(({id})=>[id,{text:"Q",options:["a","b","c","d"],correct:1,level:1}]));
  const controller=new RoomController({store,history,questions,clock:()=>now,
    getSettings:()=>({mode:"free",games:{quiz:true},minimumPlayers:1})});
  const preview=()=>completedRotationPreview(catalog,{publishedAt:start,now,history,store});
  const {code}=controller.create({uid:"u",name:"Joueur",ids:[0,2],seconds:10});
  controller.act(code,"u",{type:"start"});
  controller.read(code,"u");
  now=end;
  const first=preview();
  assert.deepEqual(first.groups[0].candidates,[{id:0,appearances:1}]);
  assert.equal(history.list().length,0);
  for(const delta of [9000,14000,24000,29000]){now=end+delta;controller.tick(code);}
  assert.equal(history.list().length,1);
  assert.deepEqual(preview(),first);
  now=end+span;
  store.sweep(now);
  assert.equal(store.codes().length,0);
  assert.deepEqual(preview().groups[0].candidates,[{id:2,appearances:1}]);
});

test("server and public quotas agree across the active bank, including numeric ties",()=>{
  const full=Object.entries(activeCategoryIndices).flatMap(([category,ids])=>
    ids.map(id=>({category,id,level:difficulty[id]})));
  const records=[{sessionId:"run",appearances:activeIds.map((id,i)=>entry(id,start,i))}];
  const ids=rotationPreview(full,records,end-1).flatMap(g=>g.candidates.map(c=>c.id));
  assert.deepEqual(ids.sort((a,b)=>a-b),rotationCandidates(activeIds,new Map(activeIds.map(id=>[id,1]))).sort((a,b)=>a-b));
});

test("duplicate catalog rows and archived questions cannot inflate the quota",()=>{
  const mixed=[...catalog.slice(0,3),{...catalog[0],id:"0"},{...catalog[3],archived:true}];
  const records=[{sessionId:"s",appearances:[entry(14,start),entry(0,start),entry(2,start)]}];
  const [group]=rotationPreview(mixed,records,start);
  assert.equal(group.active,3);
  assert.deepEqual(group.candidates,[{id:0,appearances:1}]);
});
