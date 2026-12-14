import {db,auth} from "./firebase-config.js";
import {isAdmin,watchAuth} from "./auth.js";
import {ref,get} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
import {bank,difficulty} from "./questions-v2.js";
import {activeCategoryIndices,archivedIds} from "./question-catalog.js";
import {reviewFor,reviewSummary} from "./question-review.js";
const $=id=>document.getElementById(id);
const month=$("month"),out=$("stats"),status=$("status"),load=$("load");
month.value=new Date().toISOString().slice(0,7);
const categories=Object.entries(activeCategoryIndices);
function node(tag,t,parent){const n=document.createElement(tag);n.textContent=t;parent.append(n);return n;}
let generation=0;
watchAuth(u=>{generation++;out.replaceChildren();load.disabled=!isAdmin(u);status.textContent=isAdmin(u)?"Choisissez un mois puis affichez les statistiques.":"Connectez-vous dans Administration.";});
load.onclick=async()=>{if(!isAdmin()||!/^\d{4}-\d{2}$/.test(month.value))return;const token=++generation;load.disabled=true;out.replaceChildren();status.textContent="Chargement…";try{
const start=Date.parse(month.value+"-01T00:00:00Z");const end=new Date(start);end.setUTCMonth(end.getUTCMonth()+1);const rolling=$("period").value==="15";const until=rolling?Date.now():end.getTime();const since=rolling?until-15*86400000:start;
const snap=await get(ref(db,"establishments/sekhmet-rochefort/rooms"));if(token!==generation||!isAdmin())return;
const counts=new Map();let total=0,rooms=0;
snap.forEach(s=>{const seen=new Set();for(const a of Object.values(s.val().appearances||{})){if(!Number.isInteger(a.questionId)||!bank[a.questionId]||!Number.isFinite(a.at)||a.at<since||a.at>=until||seen.has(a.questionId))continue;seen.add(a.questionId);counts.set(a.questionId,(counts.get(a.questionId)||0)+1);total++;}if(seen.size)rooms++;});
status.textContent=rooms+" parties · "+total+" apparitions enregistrées (UTC) · "+archivedIds.length+" questions archivées, exclues de la rotation";
const allIds=categories.flatMap(([,ids])=>ids);const totals=[allIds.filter(id=>difficulty[id]<=2).length,allIds.filter(id=>difficulty[id]===3).length,allIds.filter(id=>difficulty[id]>=4).length];node("h2","Objectif du catalogue",out);node("p",allIds.length+" / 2000 questions actives · Faciles : "+totals[0]+" / 1000 · Intermédiaires : "+totals[1]+" / 600 · Difficiles : "+totals[2]+" / 400",out);const review=reviewSummary();node("p","Contrôle documentaire : "+review.verified+" vérifiées · "+review.pending+" en attente · "+review.rejected+" rejetées",out);
for(const [name,ids] of categories){const section=node("section","",out);section.className="panel";node("h2",name,section);const tiers=[ids.filter(id=>difficulty[id]<=2).length,ids.filter(id=>difficulty[id]===3).length,ids.filter(id=>difficulty[id]>=4).length];node("p",ids.length+" / 200 questions actives · Faciles : "+tiers[0]+" / 100 · Intermédiaires : "+tiers[1]+" / 60 · Difficiles : "+tiers[2]+" / 40",section);for(let level=1;level<=5;level++){const list=ids.filter(id=>difficulty[id]===level).sort((a,b)=>(counts.get(b)||0)-(counts.get(a)||0)||a-b);if(!list.length)continue;const details=node("details","",section);node("summary","Niveau "+level+" — "+list.length+" questions",details);const ol=node("ol","",details);const quota=Math.min(Math.floor(list.length/2),list.filter(id=>(counts.get(id)||0)>0).length);node("p","Simulation : "+quota+" question(s) à renouveler sur "+list.length,details);for(const [i,id] of list.entries()){const li=node("li",bank[id][0]+" — "+(counts.get(id)||0)+" apparition(s)",ol);node("span"," · Documentation : "+({verified:"vérifiée",pending:"en attente",rejected:"rejetée"}[reviewFor(id).status]),li);node("strong",i<quota?" · Priorité de renouvellement":" · À conserver",li);const record=reviewFor(id);if(record.status==="verified"){const doc=node("details","",li);node("summary","Source et explication",doc);node("p",record.explanation,doc);node("p","Vérification : "+record.checkedAt,doc);const link=node("a","Consulter la source",doc);link.href=record.source;link.target="_blank";link.rel="noopener noreferrer";}}}}
}catch(e){if(token===generation)status.textContent=e.message;}finally{if(token===generation)load.disabled=!isAdmin();}};
