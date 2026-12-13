import {readFileSync,writeFileSync,renameSync,mkdirSync} from "node:fs";
import {dirname} from "node:path";
import {randomUUID} from "node:crypto";
import {completedRecord} from "./history.mjs";
export class FileHistory {
 #records=new Map();
 constructor(path){this.path=path;try{const rows=JSON.parse(readFileSync(path,"utf8"));if(!Array.isArray(rows))throw Error("Invalid history");for(const r of rows)this.#records.set(r.sessionId,r);}catch(e){if(e.code!=="ENOENT")throw e;}}
 save(id,game){if(this.#records.has(id))return structuredClone(this.#records.get(id));const record=completedRecord(id,game);const next=[...this.#records.values(),record];mkdirSync(dirname(this.path),{recursive:true});const tmp=this.path+"."+randomUUID()+".tmp";writeFileSync(tmp,JSON.stringify(next),{mode:0o600});renameSync(tmp,this.path);this.#records.set(id,record);return structuredClone(record);}
 list(){return [...this.#records.values()].map(r=>structuredClone(r));}
}
