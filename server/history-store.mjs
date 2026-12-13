import {completedRecord} from "./history.mjs";
export class HistoryStore {
 #records=new Map();
 save(id,game){if(!this.#records.has(id))this.#records.set(id,completedRecord(id,game));return structuredClone(this.#records.get(id));}
 list(){return [...this.#records.values()].map(r=>structuredClone(r));}
}
