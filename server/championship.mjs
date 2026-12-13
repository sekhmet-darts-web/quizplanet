// UTC periods; stable player IDs required. Only fully corrected multiplayer games qualify.
export function championship(records,{from,to,minPlayers=2}){
 if(!Number.isFinite(from)||!Number.isFinite(to)||from>=to)throw Error("Invalid period");
 const players=new Map(),seen=new Set();
 for(const r of records){if(seen.has(r.sessionId)||r.finishedAt<from||r.finishedAt>=to||r.correctedCount!==r.questionCount||r.questionCount<1||r.ranking.length<minPlayers)continue;seen.add(r.sessionId);
 const best=Math.max(...r.ranking.map(p=>p.score));
 for(const p of r.ranking){const old=players.get(p.uid)||{uid:p.uid,name:p.name,games:0,wins:0,score:0,last:0};old.games++;old.score+=p.score;if(best>0&&p.score===best)old.wins++;if(r.finishedAt>=old.last){old.name=p.name;old.last=r.finishedAt;}players.set(p.uid,old);}
 }
 return [...players.values()].sort((a,b)=>b.score-a.score||b.wins-a.wins||a.uid.localeCompare(b.uid)).map(({last,...p},i,a)=>({...p,rank:i&&a[i-1].score===p.score&&a[i-1].wins===p.wins?a.findIndex(x=>x.score===p.score&&x.wins===p.wins)+1:i+1}));
}
export function periodBounds(period,now=Date.now()){const d=new Date(now),y=d.getUTCFullYear(),m=d.getUTCMonth(),day=d.getUTCDate();if(period==="year")return {from:Date.UTC(y,0,1),to:Date.UTC(y+1,0,1)};if(period==="month")return {from:Date.UTC(y,m,1),to:Date.UTC(y,m+1,1)};if(period==="week"){const from=Date.UTC(y,m,day-(d.getUTCDay()+6)%7);return {from,to:from+7*86400000};}throw Error("Invalid period");}
