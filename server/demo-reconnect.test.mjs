import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";

const html=await readFile(new URL("./demo.html",import.meta.url),"utf8");
const source=html.split('<script type="module">')[1].split("</script>")[0];
const flush=()=>new Promise(resolve=>setImmediate(resolve));

async function openDemo(failAt,search="",status=503,categories=[{name:"Pop",count:5}]){
  const events={},timers={},calls=[],elements={};
  const storage=new Map([["qp-room","123456"],["qp-demo-token","original"]]);
  const element=()=>({
    children:[],append(n){this.children.push(n);},replaceChildren(){this.children=[];},
    querySelectorAll(){return this.children.filter(n=>n.onclick);}
  });
  const document={createElement:element,getElementById:id=>elements[id]??=element()};
  const cache={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  let failure=failAt,answer=null,room;
  async function fetch(path,{method,headers}){
    calls.push([path,method,headers.Authorization]);
    if(method==="POST"&&path.startsWith("/rooms/"))answer=1;
    if(path===failure){
      if(!status)throw TypeError("offline");
      return {ok:false,status,json:async()=>({error:"unavailable"})};
    }
    return {ok:true,json:async()=>path==="/config"?{categories,enabled:true}:
      room??{phase:"question",players:{},myAnswer:answer,question:{text:"Test",options:["A","B"]},deadline:Date.now()+5000}};
  }
  runInNewContext(source,{fetch,document,localStorage:cache,sessionStorage:cache,location:{search},
    window:{addEventListener:(k,v)=>events[k]=v},setInterval:(fn,ms)=>timers[ms]=fn,AbortSignal,URLSearchParams});
  await flush();
  return {calls,events,timers,storage,elements,show:async state=>{room=state;await timers[1000]();await flush();},fail:path=>failure=path};
}

for(const path of ["/identity","/config","/rooms/123456"]){
  test("resume after interrupted "+path,async()=>{
    const d=await openDemo(path,"",path==="/identity"?0:503);
    assert.equal(d.storage.get("qp-room"),"123456");
    assert.equal(d.elements.retry.hidden,false);
    d.fail(null);
    await Promise.all([d.events.online(),d.elements.retry.onclick(),d.timers[5000]()]);
    assert.equal(d.elements.retry.hidden,true);
    assert.equal(d.elements.game.children[0].textContent,"Salle 123456");
    assert.equal(d.elements.category.children.length,1);
    assert.ok(d.calls.every(([,method,auth])=>method==="GET"&&auth==="Bearer original"));
    assert.equal(d.calls.filter(([p])=>p==="/rooms/123456").length,path.startsWith("/rooms")?2:1);
  });
}
test("a different invitation takes precedence",async()=>{
  const d=await openDemo(null,"?room=654321");
  assert.equal(d.elements.code.value,"654321");
  assert.equal(d.calls.length,2);
});
test("expired room stops polling",async()=>{
  const d=await openDemo("/rooms/123456","",404);
  assert.equal(d.storage.has("qp-room"),false);
  d.timers[1000]();
  d.timers[5000]();
  assert.equal(d.calls.length,3);
});
test("poll failure locks stale answers until a successful read",async()=>{
  const d=await openDemo(null,"?room=123456");
  d.fail("/rooms/123456");
  d.timers[1000]();
  await flush();
  assert.equal(d.elements.game.children.at(-1).disabled,true);
  d.fail(null);
  await d.timers[5000]();
  assert.ok(!d.elements.game.children.at(-1).disabled);
  assert.ok(d.calls.every(([,method])=>method==="GET"));
});
test("a lost acknowledgement never replays the submitted answer",async()=>{
  const d=await openDemo(null,"",0);
  d.fail("/rooms/123456");
  await d.elements.game.children.at(-1).onclick();
  d.timers[1000]();
  await flush();
  d.fail(null);
  await d.elements.retry.onclick();
  assert.equal(d.elements.game.children.at(-1).textContent,"B ✓");
  assert.equal(d.calls.filter(([,method])=>method==="POST").length,1);
});

test("correction renders a dated source only during results",async()=>{
  const {elements,show}=await openDemo();
  const review={source:"https://example.org/ref",checkedAt:"2026-01-03",explanation:"<b>Indice</b>"};
  const state={phase:"result",players:{},question:{text:"Test",options:["A","B"],review},
    ranking:[],results:[{correct:1}],index:0};
  await show(state);
  const nodes=()=>elements.game.children;
  assert.ok(nodes().some(n=>n.textContent===review.explanation));
  const link=nodes().find(n=>n.href===review.source);
  assert.equal(link.textContent,"Source vérifiée le 03/01/2026");
  assert.equal(link.rel,"noopener noreferrer");
  await show({...state,phase:"question",deadline:Date.now()+5000,myAnswer:null});
  assert.ok(!nodes().some(n=>n.href||n.textContent===review.explanation));
  await show({...state,question:{...state.question,review:{...review,source:"javascript:void(0)"}}});
  assert.ok(!nodes().some(n=>n.href));
});

test("verified filter updates availability and remains enforced after a room refresh",async()=>{
  const {elements:e,timers}=await openDemo(null,"",503,[{name:"Pop",count:15,verified:5},{name:"Sport",count:10,verified:7}]);
  assert.equal(e.reviewFilter.hidden,false);
  e.count.value="10";
  e.verifiedOnly.checked=true;
  e.verifiedOnly.onchange();
  assert.match(e.availability.textContent,/12 questions vérifiées/);
  assert.equal(e.create.disabled,false);
  e.category.value="Pop";
  e.category.onchange();
  assert.match(e.availability.textContent,/5 questions vérifiées/);
  assert.equal(e.create.disabled,true);
  await timers[1000]();
  await flush();
  assert.equal(e.create.disabled,true);
  e.count.value="5";
  e.count.onchange();
  assert.equal(e.create.disabled,false);
  e.verifiedOnly.checked=false;
  e.verifiedOnly.onchange();
  assert.equal(e.availability.textContent,"");
});
