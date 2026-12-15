import {randomInt} from 'node:crypto';
import {roomAccess} from './room-access.mjs';
import {startRound,finishClue,tickRound,castVote,publicRound,playerRound} from './comptoir.mjs';

// Dedicated store. The caller authenticates uid, verifies presence and enables
// the game for this venue. Only request is untrusted. One round per room.
export function comptoirRooms({store,access,choosePair,clock=Date.now}){
  const allows=roomAccess(access);
  const {ownerUid,venueId}=access;
  function check(uid,action,game,onsite){
    if(!allows(uid,action,game,onsite))throw Error('Accès refusé');
  }
  function participant(uid,name){
    if(typeof name!=='string'||!name.trim()||name.trim().length>30)throw Error('Pseudo invalide');
    return {uid,name:name.trim()};
  }
  function state(game,uid){
    if(!Object.hasOwn(game.players,uid))throw Error('Accès refusé');
    if(game.round)return playerRound(game.round,uid);
    return {phase:'lobby',names:Object.values(game.players).map(p=>p.name),
      host:uid===game.owner,remote:game.inviteVenue===venueId};
  }
  function create(uid,name,onsite=false){
    check(uid,'create',null,onsite);
    const game={kind:'comptoir',owner:uid,phase:'lobby',players:{[uid]:participant(uid,name)}};
    if(uid===ownerUid)game.inviteVenue=venueId;
    for(let i=0;i<10;i++){
      const code=String(randomInt(100000,1000000));
      if(store.read(code))continue;
      store.create(code,game,clock());
      return {code,state:state(game,uid)};
    }
    throw Error('Salle indisponible');
  }
  function load(code){
    const row=store.read(code);
    if(row?.game.kind!=='comptoir')throw Error('Salle inconnue');
    return row;
  }
  function read(code,uid,onsite=false){
    const {game}=load(code);
    check(uid,'liveState',game,onsite);
    return state(game,uid);
  }
  function act(code,uid,request,onsite=false){
    const {game,version}=load(code);
    const now=clock();
    const {type}=request;
    check(uid,type,game,onsite);
    if(type==='join'){
      if(Object.hasOwn(game.players,uid))return state(game,uid);
      const p=participant(uid,request.name);
      if(Object.values(game.players).some(x=>x.name.toLowerCase()===p.name.toLowerCase()))
        throw Error('Pseudo déjà pris');
      game.players={...game.players,[uid]:p};
    }else if(type==='start'){
      game.round=startRound(Object.values(game.players),choosePair(),now,
        {seconds:request.seconds,tipsy:request.tipsy});
      game.phase='playing';
    }else if(type==='clue'&&game.round){
      game.round=finishClue(game.round,uid,request.turn,now);
    }else if(type==='vote'&&game.round){
      game.round=castVote(game.round,uid,request.ballot,request.target);
      if(game.round.phase==='verdict'){
        game.phase='finished';
        game.finishedAt=now;
      }
    }else throw Error('Commande invalide');
    store.write(code,version,game);
    return state(game,uid);
  }
  function tick(code){
    const {game,version}=load(code);
    if(game.phase!=='playing')return;
    const updated=tickRound(game.round,clock());
    if(updated!==game.round)store.write(code,version,{...game,round:updated});
  }
  // Internal adapter for a separately authorized display, never a player API.
  function display(code){
    const {game}=load(code);
    return game.round?publicRound(game.round):{phase:'lobby',names:Object.values(game.players).map(p=>p.name)};
  }
  return {create,read,act,tick,display};
}
