import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
test("HTTP demo multiplayer", {timeout:30000}, async()=>{
 const child=spawn(process.execPath,["server/demo.mjs"],{stdio:["ignore","pipe","pipe"]});
 try{
 await Promise.race([once(child.stdout,"data"),once(child,"exit").then(()=>{throw Error("Server exited");})]);
 const base="http://127.0.0.1:8787";
 async function call(path,token,body){const r=await fetch(base+path,{method:body===undefined?"GET":"POST",headers:{...(token?{Authorization:"Bearer "+token}:{}),"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json()};}
 const a=(await call("/identity",null,{})).data.token,b=(await call("/identity",null,{})).data.token;
 const created=await call("/rooms",a,{name:"Alice"});assert.equal(created.status,200);const path="/rooms/"+created.data.code;
 assert.equal((await call(path,null)).status,401);
 assert.equal((await call(path,a,{type:"start"})).status,400);
 assert.equal((await call(path,b,{type:"join",name:"Bob"})).status,200);
 assert.equal((await call(path,a,{type:"start"})).data.phase,"question");
 assert.equal((await call(path,a,{type:"answer",choice:1})).status,200);
 assert.equal((await call(path,a,{type:"answer",choice:1})).status,400);
 assert.equal((await call(path,b)).data.myAnswer,null);
 assert.equal((await call(path,b)).data.question.correct,undefined);
 }finally{child.kill();}
});
