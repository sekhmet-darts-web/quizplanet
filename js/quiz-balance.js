export const tier=level=>level<=2?1:level===3?2:3;
export const pointsFor=level=>100*tier(level);
export function balanced(pool,count,level,progressive=true){
 const targets=[Math.round(count*.5),Math.round(count*.8)-Math.round(count*.5)];targets.push(count-targets[0]-targets[1]);
 const groups=[1,2,3].map(t=>pool.filter(id=>tier(level(id))===t));
 const chosen=[];for(let i=0;i<3;i++)chosen.push(...groups[i].splice(0,targets[i]));
 while(chosen.length<count){const g=groups.find(g=>g.length);if(!g)break;chosen.push(g.shift());}
 if(progressive)return chosen.sort((a,b)=>level(a)-level(b));
 const selected=new Set(chosen);return pool.filter(id=>selected.has(id));
}
