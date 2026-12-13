export function rotationPreview(catalog,records,now){
 const counts=new Map(),seen=new Set(),from=now-15*86400000;
 for(const r of records)for(const a of r.appearances||[]){const key=JSON.stringify([r.sessionId,a.index]);if(a.at<from||a.at>now||seen.has(key))continue;seen.add(key);counts.set(a.questionId,(counts.get(a.questionId)||0)+1);}
 const groups=new Map();for(const q of catalog){if(q.archived)continue;const key=JSON.stringify([q.category,q.level]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(q);}
 return [...groups].map(([key,qs])=>{const [category,level]=JSON.parse(key);return {category,level,active:qs.length,candidates:qs.filter(q=>counts.has(q.id)).sort((a,b)=>counts.get(b.id)-counts.get(a.id)||String(a.id).localeCompare(String(b.id))).slice(0,Math.floor(qs.length/2)).map(q=>({id:q.id,appearances:counts.get(q.id)}))};});
}
