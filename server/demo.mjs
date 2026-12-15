import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {RoomStore} from "./room-store.mjs";
import {RoomController} from "./room-controller.mjs";
import {createScheduler} from "./scheduler.mjs";
import {identities} from "./demo-identity.mjs";
import {randomUUID} from "node:crypto";
// Local demonstration only: ephemeral identities, sample questions, no Firebase.
const sampleQuestions={a:{text:"Combien font 2 + 2 ?",options:["3","4","5","6"],correct:1,level:1},b:{text:"Quelle est la capitale du Portugal ?",options:["Madrid","Rome","Lisbonne","Athènes"],correct:2,level:2}};
import {championship,periodBounds} from "./championship.mjs";
import {HistoryStore} from "./history-store.mjs";
import {loadPublicBank} from "./public-bank.mjs";
const {questions,catalog}=process.env.QP_FULL_BANK==="1"?await loadPublicBank():{questions:sampleQuestions,catalog:Object.entries(sampleQuestions).map(([id,q])=>({id,category:"Culture générale",level:q.level}))};
import {FileHistory} from "./file-history.mjs";
const history=process.env.QP_HISTORY_FILE?new FileHistory(process.env.QP_HISTORY_FILE):new HistoryStore();
import {FileRooms} from "./file-rooms.mjs";
import {connectFirebase} from "./firebase-runtime.mjs";
const firebase=process.env.QP_FIREBASE==="1"?await connectFirebase(process.env.QP_ESTABLISHMENT):null;
import {inviteImage,roomLink} from "./room-invite.mjs";

// Explicit opt-in. Demo tokens can never activate owner access.
const invitationDemo=process.env.QP_INVITE_DEMO==="1";
if(invitationDemo && !firebase)throw Error("Firebase required for invitation demo");
if(invitationDemo)inviteImage(roomLink(process.env.QP_PUBLIC_ORIGIN,"123456"));
const access=invitationDemo ? {
 ownerUid:process.env.QP_OWNER_UID,
 venueId:process.env.QP_ESTABLISHMENT||"sekhmet-rochefort"
}:null;
const store=process.env.QP_ROOMS_FILE?new FileRooms(process.env.QP_ROOMS_FILE):new RoomStore(),controller=new RoomController({access,store,questions,catalog,history,getSettings:firebase?firebase.getSettings:()=>({mode:"free",games:{quiz:true},minimumPlayers:2})});
const scheduler=createScheduler({controller,store});for(const code of store.codes())scheduler.track(code);scheduler.start();
const identity=identities(process.env.QP_IDENTITY_SECRET||randomUUID());
import {rateLimiter} from "./rate-limit.mjs";
const requests=rateLimiter({limit:240}),issuance=rateLimiter({limit:20});
const server=createServer(async(req,res)=>{res.setHeader("Content-Type","application/json");res.setHeader("Cache-Control","no-store");try{
 const ip=req.socket.remoteAddress||"unknown";if(!requests.allow(ip)){res.statusCode=429;throw Error("Too many requests");}
 const path=new URL(req.url,"http://localhost").pathname;
 if(req.method==="GET"&&path==="/"){res.setHeader("Content-Type","text/html; charset=utf-8");res.end(await readFile(new URL("./demo.html",import.meta.url)));return;}
 if(req.method==="GET"&&path==="/health"){res.end(JSON.stringify({ok:true}));return;}
 let result;
 if(req.method==="POST"&&path==="/identity"){if(firebase){res.statusCode=403;throw Error("Use Firebase sign-in");}if(!issuance.allow(ip)){res.statusCode=429;throw Error("Too many identities");}result={token:identity.issue()};}
 else {let uid;try{uid=firebase?(await firebase.authenticate(req.headers.authorization)).uid:identity.verify(req.headers.authorization?.replace(/^Bearer /,""));}catch{res.statusCode=401;throw Error("Identity required");}if(!uid){res.statusCode=401;throw Error("Identity required");}
 // This loopback-only demo has no trusted venue presence provider.
 // Invitation mode fails closed for ordinary remote creation.
 const onsite=false;
 let body={};if(req.method==="POST"){let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>4096)throw Error("Request too large");}body=JSON.parse(raw||"{}");}
 if(req.method==="GET"&&path==="/identity")result={valid:true};
 else if(req.method==="GET"&&path==="/config"){const settings=controller.getSettings();result={enabled:settings?.mode==="free"&&settings?.games?.quiz===true&&!settings.approvalRequired,minPlayers:settings?.minimumPlayers??2,categories:controller.categoryCounts()};}
 else if(req.method==="GET"&&path==="/championship"){const period=new URL(req.url,"http://localhost").searchParams.get("period")||"week";result=championship(history.list(),periodBounds(period)).map(({uid,...p})=>p);}
 else if(req.method==="POST"&&path==="/rooms"){result=controller.create({uid,verifiedOnly:body.verifiedOnly,name:body.name,count:process.env.QP_FULL_BANK==="1"?(body.count??10):2,category:process.env.QP_FULL_BANK==="1"?body.category:undefined,progressive:body.progressive!==false,seconds:body.seconds??10},onsite);scheduler.track(result.code);}
 else if(req.method==="GET"&&/^\/rooms\/\d{6}\/invite$/.test(path)){
   const code=path.split("/")[2];
   if(!controller.authorize?.(uid,"invite",store.read(code)?.game)){
     res.statusCode=403;throw Error("Invitation indisponible");
   }
   const link=roomLink(process.env.QP_PUBLIC_ORIGIN,code);
   result={link,image:inviteImage(link)};
 }
 else {const match=path.match(/^\/rooms\/(\d{6})$/);if(!match)throw Error("Unknown endpoint");if(req.method==="GET")result=controller.read(match[1],uid,onsite);else if(req.method==="POST")result=controller.act(match[1],uid,body,onsite);else throw Error("Invalid method");}}
 res.end(JSON.stringify(result));
 }catch(e){if(res.statusCode===200)res.statusCode=400;res.end(JSON.stringify({error:e.message}));}});
const port=Number(process.env.PORT||8787);server.requestTimeout=15000;server.headersTimeout=10000;
server.listen(port,"127.0.0.1",()=>console.log("Local demo port: "+port));
server.on("close",()=>{scheduler.stop();firebase?.close();});
