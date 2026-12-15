import test from "node:test";import assert from "node:assert/strict";import {selectQuestions} from "./catalog-selection.mjs";
const catalog=Array.from({length:10},(_,i)=>({id:String(i),category:"Sport",level:i%5+1}));catalog.push({id:"archived",category:"Sport",level:1,archived:true});
test("prefer unseen questions and exclude archived items",()=>{const records=[{appearances:[{questionId:"0",at:10},{questionId:"1",at:20}]}];const ids=selectQuestions(catalog,records,{category:"Sport",count:5,now:30,random:()=>0});assert.equal(new Set(ids).size,5);assert.ok(!ids.includes("archived"));assert.equal(ids.filter(id=>["0","1"].includes(id)).length,1);assert.ok(ids.includes("0")&&!ids.includes("1"));});
test("progressive levels and insufficient pool",()=>{const ids=selectQuestions(catalog,[],{count:5,progressive:true,random:()=>0});const levels=ids.map(id=>catalog.find(q=>q.id===id).level);assert.deepEqual(levels,levels.slice().sort((a,b)=>a-b));assert.equal(levels.filter(l=>l<=2).length,3);assert.equal(levels.filter(l=>l===3).length,1);assert.equal(levels.filter(l=>l>=4).length,1);assert.throws(()=>selectQuestions(catalog,[],{count:11}));});

import {RoomController} from "./room-controller.mjs";import {RoomStore} from "./room-store.mjs";import {HistoryStore} from "./history-store.mjs";
test("next room avoids previously played question",()=>{let now=0;const store=new RoomStore(),history=new HistoryStore(),questions=Object.fromEntries(catalog.map(q=>[q.id,{text:q.id,options:["a","b","c","d"],correct:0,level:q.level}]));const c=new RoomController({store,history,catalog,questions,clock:()=>now,getSettings:()=>({mode:"free",games:{quiz:true},minimumPlayers:1})});const a=c.create({uid:"u",name:"A",count:1,seconds:10});c.act(a.code,"u",{type:"start"});now=10000;c.tick(a.code);now=15000;c.tick(a.code);const b=c.create({uid:"v",name:"B",count:1,seconds:10});assert.notEqual(store.read(a.code).game.ids[0],store.read(b.code).game.ids[0]);});

test("ten questions use five easy, three intermediate and two difficult",()=>{const pool=Array.from({length:30},(_,i)=>({id:String(i),level:i%5+1}));for(const progressive of [true,false]){const ids=selectQuestions(pool,[],{count:10,progressive,random:()=>0});const levels=ids.map(id=>pool.find(q=>q.id===id).level);assert.deepEqual([levels.filter(l=>l<=2).length,levels.filter(l=>l===3).length,levels.filter(l=>l>=4).length],[5,3,2]);}});

test("unseen questions are preferred within each tier when enough exist",()=>{const pool=Array.from({length:30},(_,i)=>({id:String(i),level:i%5+1}));const records=[{appearances:[{questionId:"0",at:10},{questionId:"2",at:20},{questionId:"4",at:30}]}];const ids=selectQuestions(pool,records,{count:10,now:40,random:()=>0});assert.ok(!ids.some(id=>["0","2","4"].includes(id)));});

test("verified rooms filter before drawing and never fall back to pending or archived IDs",()=>{
  const questions=Object.fromEntries(catalog.map(q=>[q.id,{
    text:q.id,options:["a","b","c","d"],correct:0,level:q.level,
    review:{status:Number(q.id)<5?"pending":"verified"}
  }]));
  const store=new RoomStore();
  const c=new RoomController({store,questions,catalog,getSettings:()=>({mode:"free",games:{quiz:true}})});
  const request={name:"Alice",uid:"alice",category:"Sport",verifiedOnly:true,count:5,progressive:true};
  assert.deepEqual(c.categoryCounts(),[{name:"Sport",count:10,verified:5}]);
  assert.throws(()=>c.create({...request,count:6}),/Pas assez/);
  assert.throws(()=>c.create({...request,verifiedOnly:"true"}),/invalide/);
  assert.throws(()=>c.create({...request,category:"Cinéma"}),/Pas assez/);
  assert.equal(store.codes().length,0);
  const {code,state}=c.create(request);
  assert.deepEqual(store.read(code).game.ids,["5","6","7","8","9"]);
  assert.equal(state.question,null);
  assert.equal(state.ids,undefined);
  const normal=c.create({uid:"bob",name:"Bob",count:10});
  assert.equal(store.read(normal.code).game.ids.length,10);
});
