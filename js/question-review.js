// Stable question IDs. Missing records are pending, never verified.
import {bank} from "./questions-v2.js";
import {activeIds} from "./question-catalog.js";
export const reviews=Object.freeze({});
export function reviewFor(id){
 if(!Number.isInteger(id)||!bank[id])return null;
 return reviews[id]||{status:"pending"};
}
export function reviewSummary(){
 const counts={verified:0,pending:0,rejected:0};
 for(const id of activeIds){const status=reviewFor(id).status;counts[status]++;}
 return counts;
}
