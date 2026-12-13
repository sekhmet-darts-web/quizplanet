import {randomInt} from "node:crypto";
export function selectQuestions(catalog,records,{category,count,progressive=false,now=Date.now(),random=randomInt}){
 if(!Number.isInteger(count)||count<1||count>40)throw Error("Invalid question count");
 const last=new Map();for(const r of records)for(const a of r.appearances||[])if(a.at<=now)last.set(a.questionId,Math.max(last.get(a.questionId)??-Infinity,a.at));
 const pool=catalog.filter(q=>!q.archived&&(!category||category==="Toutes"||q.category===category));
 if(pool.length<count)throw Error("Not enough questions");
 const shuffled=pool.slice();for(let i=shuffled.length-1;i>0;i--){const j=random(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
 shuffled.sort((a,b)=>(last.get(a.id)??-Infinity)-(last.get(b.id)??-Infinity)||0);
 if(!progressive)return shuffled.slice(0,count).map(q=>q.id);
 const chosen=[];for(let i=0;i<count;i++){const target=count===1?1:1+Math.round(i*4/(count-1));let best=0;for(let j=1;j<shuffled.length;j++)if(Math.abs(shuffled[j].level-target)<Math.abs(shuffled[best].level-target))best=j;chosen.push(shuffled.splice(best,1)[0]);}
 return chosen.sort((a,b)=>a.level-b.level).map(q=>q.id);
}
