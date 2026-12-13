import {ranking} from "./game-engine.mjs";
// Pure record builder. Persist using a trusted server and an atomic create-if-absent operation.
export function completedRecord(sessionId,game){
 if(typeof sessionId!=="string"||!sessionId||game.phase!=="finished"||!Number.isFinite(game.finishedAt))throw Error("Completed session required");
 return {sessionId,createdAt:game.createdAt,startedAt:game.startedAt??null,finishedAt:game.finishedAt,questionCount:game.ids.length,correctedCount:Object.keys(game.results).length,ranking:ranking(game),questions:Object.keys(game.results).map(Number).sort((a,b)=>a-b).map(i=>({index:i,questionId:game.ids[i]}))};
}
