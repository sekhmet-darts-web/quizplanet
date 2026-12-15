import {randomInt} from "node:crypto";
export function selectQuestions(catalog,records,{category,count,progressive=false,verifiedOnly=false,isVerified=()=>false,now=Date.now(),random=randomInt}){
 if(!Number.isInteger(count)||count<1||count>40)throw Error("Invalid question count");
 const last=new Map();for(const r of records)for(const a of r.appearances||[])if(a.at<=now)last.set(a.questionId,Math.max(last.get(a.questionId)??-Infinity,a.at));
 const pool=catalog.filter(q=>!q.archived&&(!verifiedOnly||isVerified(q.id))&&(!category||category==="Toutes"||q.category===category));
 if(pool.length<count)throw Error(verifiedOnly?"Pas assez de questions vérifiées. Réduisez le nombre ou changez de catégorie.":"Not enough questions");
 const shuffled=pool.slice();for(let i=shuffled.length-1;i>0;i--){const j=random(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
 shuffled.sort((a,b)=>(last.get(a.id)??-Infinity)-(last.get(b.id)??-Infinity)||0);
 const tier=q=>q.level<=2?1:q.level===3?2:3;
 const targets=[Math.round(count*.5),Math.round(count*.8)-Math.round(count*.5),count-Math.round(count*.8)];
 const groups=[1,2,3].map(t=>shuffled.filter(q=>tier(q)===t));
 const chosen=[];for(let i=0;i<3;i++)chosen.push(...groups[i].splice(0,targets[i]));
 while(chosen.length<count)chosen.push(groups.find(g=>g.length).shift());
 const ids=new Set(chosen.map(q=>q.id));return (progressive?chosen.sort((a,b)=>a.level-b.level):shuffled.filter(q=>ids.has(q.id))).map(q=>q.id);
}
