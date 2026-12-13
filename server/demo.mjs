import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {RoomStore} from "./room-store.mjs";
import {RoomController} from "./room-controller.mjs";
import {createScheduler} from "./scheduler.mjs";
import {randomUUID} from "node:crypto";
// Local demonstration only: ephemeral identities, sample questions, no Firebase.
const questions={a:{text:"Combien font 2 + 2 ?",options:["3","4","5","6"],correct:1,level:1},b:{text:"Quelle est la capitale du Portugal ?",options:["Madrid","Rome","Lisbonne","Athènes"],correct:2,level:2}};
import {championship,periodBounds} from "./championship.mjs";
import {HistoryStore} from "./history-store.mjs";
const catalog=Object.entries(questions).map(([id,q])=>({id,category:"Culture générale",level:q.level}));
import {FileHistory} from "./file-history.mjs";
const history=process.env.QP_HISTORY_FILE?new FileHistory(process.env.QP_HISTORY_FILE):new HistoryStore();
const store=new RoomStore(),controller=new RoomController({store,questions,catalog,history,getSettings:()=>({mode:"free",games:{quiz:true},minimumPlayers:2})});
const scheduler=createScheduler({controller,store});scheduler.start();
const tokens=new Set();
const server=createServer(async(req,res)=>{res.setHeader("Content-Type","application/json");res.setHeader("Cache-Control","no-store");try{
 const path=new URL(req.url,"http://localhost").pathname;
 if(req.method==="GET"&&path==="/"){res.setHeader("Content-Type","text/html; charset=utf-8");res.end(await readFile(new URL("./demo.html",import.meta.url)));return;}
 let result;
 if(req.method==="POST"&&path==="/identity"){if(tokens.size>=1000)throw Error("Demo capacity reached");const uid=randomUUID();tokens.add(uid);result={token:uid};}
 else {const uid=req.headers.authorization?.replace(/^Bearer /,"");if(!tokens.has(uid)){res.statusCode=401;throw Error("Identity required");}
 let body={};if(req.method==="POST"){let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>4096)throw Error("Request too large");}body=JSON.parse(raw||"{}");}
 if(req.method==="GET"&&path==="/championship"){const period=new URL(req.url,"http://localhost").searchParams.get("period")||"week";result=championship(history.list(),periodBounds(period)).map(({uid,...p})=>p);}
 else if(req.method==="POST"&&path==="/rooms"){result=controller.create({uid,name:body.name,count:2,progressive:true,seconds:10});scheduler.track(result.code);}
 else {const match=path.match(/^\/rooms\/(\d{6})$/);if(!match)throw Error("Unknown endpoint");if(req.method==="GET")result=controller.read(match[1],uid);else if(req.method==="POST")result=controller.act(match[1],uid,body);else throw Error("Invalid method");}}
 res.end(JSON.stringify(result));
 }catch(e){if(res.statusCode===200)res.statusCode=400;res.end(JSON.stringify({error:e.message}));}});
server.listen(8787,"127.0.0.1",()=>console.log("Local demo: http://127.0.0.1:8787"));
server.on("close",()=>scheduler.stop());
