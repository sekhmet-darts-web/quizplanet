import {RoomStore} from "./room-store.mjs";import {readFileSync,writeFileSync,renameSync,mkdirSync,unlinkSync} from "node:fs";import {dirname} from "node:path";import {randomUUID} from "node:crypto";
export class FileRooms{
 constructor(path){this.path=path;let snapshot;try{snapshot=JSON.parse(readFileSync(path,"utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}this.store=new RoomStore(snapshot);}
 read(code){return this.store.read(code);}codes(){return this.store.codes();}
 mutate(fn){const next=new RoomStore(this.store.snapshot());const result=fn(next);const snapshot=next.snapshot();if(JSON.stringify(snapshot)===JSON.stringify(this.store.snapshot()))return result;mkdirSync(dirname(this.path),{recursive:true});const tmp=this.path+"."+randomUUID()+".tmp";try{writeFileSync(tmp,JSON.stringify(snapshot),{mode:0o600});renameSync(tmp,this.path);}catch(e){try{unlinkSync(tmp);}catch{}throw e;}this.store=next;return result;}
 create(...args){return this.mutate(s=>s.create(...args));}write(...args){return this.mutate(s=>s.write(...args));}sweep(...args){return this.mutate(s=>s.sweep(...args));}
}
