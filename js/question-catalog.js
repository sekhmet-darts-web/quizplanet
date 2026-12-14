import {bank,categoryIndices,difficulty} from "./questions-v2.js";
// Stable IDs: archived entries remain in bank for historical results.
export const archivedIds=Object.freeze([269,275,289,292,294,300,447,451]);
const archived=new Set(archivedIds);
export const activeCategoryIndices=Object.fromEntries(Object.entries(categoryIndices).map(([name,ids])=>[name,ids.filter(id=>!archived.has(id))]));
export const activeIds=Array.from(new Set(Object.values(activeCategoryIndices).flat()));
export function rotationCandidates(ids,counts){return [1,2,3,4,5].flatMap(level=>{const group=ids.filter(id=>difficulty[id]===level);return group.filter(id=>(counts.get(id)||0)>0).sort((a,b)=>counts.get(b)-counts.get(a)||a-b).slice(0,Math.floor(group.length/2));});}
