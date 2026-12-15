import {randomInt,randomUUID} from "node:crypto";
import {newSession,command,view} from "./session-service.mjs";
import {selectQuestions} from "./catalog-selection.mjs";
import {roomAccess} from "./room-access.mjs";
export class RoomController {
 constructor({store,questions,getSettings,clock=Date.now,history=null,catalog=null,access=null}){
  this.authorize=access?roomAccess(access):null;
  this.venueId=access?.venueId;
  this.ownerUid=access?.ownerUid;
  Object.assign(this,{store,questions,getSettings,clock,history,catalog});}
 check(uid,action,game,onsite){
  if(this.authorize&&!this.authorize(uid,action,game,onsite))throw Error("Accès à la salle refusé");
 }
 isVerified(id){
  return this.questions[id]?.review?.status==="verified";
 }
 categoryCounts(){
  const counts=new Map();
  for(const {id,category,archived} of this.catalog??[]){
   if(archived)continue;
   if(!counts.has(category))counts.set(category,{name:category,count:0,verified:0});
   const entry=counts.get(category);
   entry.count++;
   if(this.isVerified(id))entry.verified++;
  }
  return [...counts.values()];
 }
 create({uid,name,ids,seconds,category,count=10,progressive=false,verifiedOnly=false},onsite=false){
  this.check(uid,"create",null,onsite);
  const now=this.clock();
  if(typeof verifiedOnly!=="boolean")throw Error("Option de vérification invalide.");
  if(verifiedOnly&&!this.catalog)throw Error("Catalogue vérifié indisponible.");
  if(this.catalog){
   ids=selectQuestions(this.catalog,this.history?.list()||[],{
    category,count,progressive,now,verifiedOnly,isVerified:id=>this.isVerified(id)
   });
  }
  const game=newSession({settings:this.getSettings(),questions:this.questions,ids,uid,name,seconds,now});
  if(this.authorize&&uid===this.ownerUid)game.inviteVenue=this.venueId;
  for(let i=0;i<10;i++){const code=String(randomInt(100000,1000000));if(this.store.read(code))continue;game.sessionId=randomUUID();this.store.create(code,game,now);return {code,state:view(game,this.questions,uid)};}throw Error("No available code");}
 act(code,uid,request,onsite=false){const r=this.store.read(code);if(!r)throw Error("Room not found");if(!["join","start","answer"].includes(request.type))throw Error("Invalid client command");this.check(uid,request.type,r.game,onsite);const game=command(r.game,{type:request.type,uid,name:request.name,choice:request.choice},this.getSettings(),this.questions,this.clock());this.store.write(code,r.version,game);this.archive(game);return view(game,this.questions,uid);}
 tick(code){const r=this.store.read(code);if(!r)return;const game=command(r.game,{type:"tick"},this.getSettings(),this.questions,this.clock());if(game!==r.game)this.store.write(code,r.version,game);this.archive(game);}
 archive(game){if(game.phase==="finished"&&game.sessionId)this.history?.save(game.sessionId,game);}
 read(code,uid,onsite=false){const r=this.store.read(code);if(!r)throw Error("Room not found");this.check(uid,"liveState",r.game,onsite);return view(r.game,this.questions,uid);}
}
