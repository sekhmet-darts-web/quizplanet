// Pure authoritative game engine; no browser or Firebase dependency.
export function createGame({ids,questions,seconds=20,correctionSeconds=5,minPlayers=2,maximumDuration=20},now){
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!questions[id]))throw Error("Invalid question selection");
 if(!Number.isInteger(minPlayers)||minPlayers<1||minPlayers>100||!Number.isInteger(maximumDuration)||maximumDuration<0||maximumDuration>180)throw Error("Invalid limits");
 if(![10,15,20,30,45,60].includes(seconds)||![3,5,8,10,15,20].includes(correctionSeconds))throw Error("Invalid timing");
 return {ids:[...ids],seconds,correctionSeconds,minPlayers,maximumDuration,phase:"lobby",index:0,players:{},answers:{},results:{},appearances:{},createdAt:now};
}
export function join(g,uid,name){if(g.phase!=="lobby"||typeof uid!=="string"||!uid||["__proto__","constructor","prototype"].includes(uid)||typeof name!=="string"||!name.trim()||name.trim().length>30)throw Error("Join rejected");if(Object.hasOwn(g.players,uid))return g;if(Object.keys(g.players).length>=100)throw Error("Room full");return {...g,players:{...g.players,[uid]:{name:name.trim()}}};}
export function start(g,now){if(g.phase!=="lobby"||Object.keys(g.players).length<g.minPlayers)throw Error("Cannot start");return {...g,phase:"question",startedAt:now,appearances:{0:now},deadline:now+g.seconds*1000};}
export function answer(g,uid,choice,now){if(g.phase!=="question"||now>=g.deadline||!Object.hasOwn(g.players,uid)||!Number.isInteger(choice)||choice<0||choice>3||Object.hasOwn(g.answers[g.index]||{},uid))throw Error("Answer rejected");return {...g,answers:{...g.answers,[g.index]:{...g.answers[g.index],[uid]:{choice,at:now}}}};}
export function advance(g,questions,now){if(!["question","result"].includes(g.phase)||now<g.deadline)return g;
 if(g.phase==="question"){const q=questions[g.ids[g.index]];return {...g,phase:"result",deadline:now+g.correctionSeconds*1000,results:{...g.results,[g.index]:{correct:q.correct,points:(q.level<=2?100:q.level===3?200:300)}}};}
 if(g.index+1>=g.ids.length||(g.maximumDuration>0&&now-g.startedAt>=g.maximumDuration*60000))return {...g,phase:"finished",finishedAt:now};
 return {...g,phase:"question",index:g.index+1,appearances:{...g.appearances,[g.index+1]:now},deadline:now+g.seconds*1000};
}
export function stop(g,now){return g.phase==="finished"?g:{...g,phase:"finished",finishedAt:now};}
export function publicView(g,questions){
 const {ids,answers,appearances,...rest}=g;
 let question=null;
 if(g.phase==="question"||g.phase==="result"){
  const q=questions[ids[g.index]];
  question={text:q.text,options:q.options,points:q.level<=2?100:q.level===3?200:300};
  if(g.phase==="result"&&q.review?.status==="verified"){
   const {explanation,source,checkedAt}=q.review;
   question.review={explanation,source,checkedAt};
  }
 }
 return {...rest,ranking:ranking(g),count:ids.length,question};
}
export function ranking(g){return Object.entries(g.players).map(([uid,p])=>({uid,name:p.name,score:Object.entries(g.results).reduce((s,[i,r])=>s+(g.answers[i]?.[uid]?.choice===r.correct?r.points:0),0)})).sort((a,b)=>b.score-a.score);}
