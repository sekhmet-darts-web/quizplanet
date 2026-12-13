// In-memory reference adapter for tests; production requires durable atomic storage.
export class RoomStore {
 #rooms=new Map();
 #last=new Map();
 constructor(snapshot){if(snapshot){this.#rooms=new Map(snapshot.rooms);this.#last=new Map(snapshot.last);}}
 snapshot(){return structuredClone({rooms:[...this.#rooms],last:[...this.#last]});}
 codes(){return [...this.#rooms.keys()];}
 create(code,game,now){
  if(!/^\d{6}$/.test(code)||this.#rooms.has(code))throw Error("Invalid or occupied code");
  if([...this.#rooms.values()].some(r=>r.game.owner===game.owner&&r.game.phase!=="finished"))throw Error("Active room exists");
  if(this.#last.has(game.owner)&&now-this.#last.get(game.owner)<30000)throw Error("Creation rate limited");
  this.#rooms.set(code,{version:0,game:structuredClone(game)});this.#last.set(game.owner,now);return this.read(code);
 }
 read(code){const r=this.#rooms.get(code);return r?structuredClone(r):null;}
 write(code,version,game){const r=this.#rooms.get(code);if(!r||r.version!==version)throw Error("Version conflict");if(game.owner!==r.game.owner)throw Error("Owner immutable");this.#rooms.set(code,{version:version+1,game:structuredClone(game)});return this.read(code);}
 sweep(now){let removed=0;for(const [code,{game}] of this.#rooms){if((game.phase==="lobby"&&now-game.createdAt>=900000)||(game.phase==="finished"&&now-(game.finishedAt??game.createdAt)>=86400000)){this.#rooms.delete(code);removed++;}}for(const [uid,at] of this.#last)if(now-at>=30000)this.#last.delete(uid);return removed;}
}
