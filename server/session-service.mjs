import {createGame,join,start,answer,advance,stop,publicView} from "./game-engine.mjs";
export function permitted(settings){return settings?.mode==="free"&&settings?.games?.quiz===true&&!settings.approvalRequired;}
export function newSession({settings,questions,ids,uid,name,seconds,now}){if(!permitted(settings))throw Error("Free play disabled");const game=createGame({ids,questions,seconds,minPlayers:settings.minimumPlayers??2,maximumDuration:settings.maximumDuration??20},now);return {...join(game,uid,name),owner:uid};}
// Caller must authenticate uid, supply trusted settings/time and persist atomically.
export function command(g,{type,uid,name,choice},settings,questions,now){if(!permitted(settings))return stop(g,now);switch(type){case "join":return join(g,uid,name);case "start":if(uid!==g.owner)throw Error("Owner required");return start(g,now);case "answer":return answer(g,uid,choice,now);case "tick":return advance(g,questions,now);default:throw Error("Unknown command");}}
export function view(g,questions,uid){const {owner,...state}=publicView(g,questions);return {...state,isOwner:owner===uid,myAnswer:g.answers[g.index]?.[uid]?.choice??null};}
