// Stable question IDs. Missing records are pending, never verified.
import {bank} from "./questions-v2.js";
import {activeIds} from "./question-catalog.js";
export const reviews=Object.freeze({
7:{"status":"verified","source":"https://science.nasa.gov/mars/facts/","explanation":"Mars doit sa couleur rouge à l’oxydation du fer présent dans ses roches et poussières.","checkedAt":"2026-12-14"},
28:{"status":"verified","source":"https://science.nasa.gov/mercury/facts/","explanation":"Mercure orbite à environ 58 millions de kilomètres du Soleil en moyenne.","checkedAt":"2026-12-14"},
138:{"status":"verified","source":"https://science.nasa.gov/jupiter/jupiter-facts/","explanation":"La Grande Tache rouge est une immense tempête dans l’atmosphère de Jupiter.","checkedAt":"2026-12-14"},503:{status:"verified",source:"https://science.nasa.gov/mars/facts/",explanation:"Le dioxyde de carbone domine la fine atmosphère martienne, qui contient aussi de l’azote et de l’argon.",checkedAt:"2026-12-14"}});
export function validReview(record){
 if(!record||record.status!=="verified")return false;
 if(typeof record.explanation!=="string"||!record.explanation.trim())return false;
 if(typeof record.source!=="string"||!/^https?:\/\/[^\s]+$/i.test(record.source))return false;
 if(typeof record.checkedAt!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(record.checkedAt))return false;
 const date=new Date(record.checkedAt);
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===record.checkedAt&&date.getTime()<=Date.now();
}
export function reviewFor(id){
 if(!Number.isInteger(id)||!bank[id])return null;
 const record=reviews[id];
 if(record?.status==="rejected"||validReview(record))return record;
 return {status:"pending"};
}
export function reviewSummary(){
 const counts={verified:0,pending:0,rejected:0};
 for(const id of activeIds){const status=reviewFor(id).status;counts[status]++;}
 return counts;
}
