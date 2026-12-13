import {randomInt,randomUUID} from "node:crypto";
import {newSession,command,view} from "./session-service.mjs";
import {selectQuestions} from "./catalog-selection.mjs";
export class RoomController {
 constructor({store,questions,getSettings,clock=Date.now,history=null,catalog=null}){Object.assign(this,{store,questions,getSettings,clock,history,catalog});}
 create({uid,name,ids,seconds,category,count=10,progressive=false}){const now=this.clock();if(this.catalog)ids=selectQuestions(this.catalog,this.history?.list()||[],{category,count,progressive,now});const game=newSession({settings:this.getSettings(),questions:this.questions,ids,uid,name,seconds,now});for(let i=0;i<10;i++){const code=String(randomInt(100000,1000000));if(this.store.read(code))continue;game.sessionId=randomUUID();this.store.create(code,game,now);return {code,state:view(game,this.questions,uid)};}throw Error("No available code");}
 act(code,uid,request){const r=this.store.read(code);if(!r)throw Error("Room not found");if(!["join","start","answer"].includes(request.type))throw Error("Invalid client command");const game=command(r.game,{type:request.type,uid,name:request.name,choice:request.choice},this.getSettings(),this.questions,this.clock());this.store.write(code,r.version,game);this.archive(game);return view(game,this.questions,uid);}
 tick(code){const r=this.store.read(code);if(!r)return;const game=command(r.game,{type:"tick"},this.getSettings(),this.questions,this.clock());if(game!==r.game)this.store.write(code,r.version,game);this.archive(game);}
 archive(game){if(game.phase==="finished"&&game.sessionId)this.history?.save(game.sessionId,game);}
 read(code,uid){const r=this.store.read(code);if(!r)throw Error("Room not found");return view(r.game,this.questions,uid);}
}
