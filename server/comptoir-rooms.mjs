import {randomInt,randomUUID} from 'node:crypto';
import {wordDeck} from './comptoir-words.mjs';
import {roomAccess} from './room-access.mjs';
import {startRound,finishClue,tickRound,castVote,publicRound,playerRound} from './comptoir.mjs';

// Match RoomStore.sweep. Neither joining nor polling extends a lobby.
const lobbyMs=15*60*1000;
const resultMs=24*60*60*1000;

// Dedicated store. The caller authenticates uid, verifies presence and enables
// the game for this venue. Only request is untrusted.
export function comptoirRooms({store,access,choosePair,clock=Date.now}){
  const deck=choosePair===undefined?wordDeck():null;
  const draw=deck?deck.peek:choosePair;
  const allows=roomAccess(access);
  const {ownerUid,venueId}=access;
  function check(uid,action,game,onsite){
    if(!allows(uid,action,game,onsite))throw Error('Accès refusé');
  }
  function participant(uid,name){
    if(typeof name!=='string'||!name.trim()||name.trim().length>30)throw Error('Pseudo invalide');
    return {uid,name:name.trim().normalize('NFC')};
  }
  function summary(game){
    return {
      roundNumber:game.roundNumber??1,
      out:(game.out??[]).map(p=>({name:p.name,role:p.card.role})),
      ...(game.resumeAt!=null?{resumeAt:game.resumeAt}:{}),
      ...(game.result?{result:game.result,phase:'finished'}:{})
    };
  }
  function settle(game,now){
    const {seats,eliminated}=game.round;
    if(eliminated!==null)game.out.push(seats[eliminated]);
    game.stalemates=eliminated===null?game.stalemates+1:0;
    const remaining=seats.filter((_,i)=>i!==eliminated);
    const roles=new Set(remaining.map(p=>p.card.role));
    let winner;
    if(roles.size===1)winner=remaining[0].card.role;
    else if(remaining.length===2)
      winner=roles.has('Inconnu du comptoir')?'Inconnu du comptoir':'Client bourré';
    else if(game.stalemates>=2)winner=null;
    else {
      game.resumeAt=now+8000;
      return;
    }
    game.phase='finished';
    game.finishedAt=now;
    game.result={winner,reveal:[...game.out,...remaining].map(({name,card})=>({
      name,role:card.role,word:card.word
    }))};
  }
  function state(game,uid){
    if(!Object.hasOwn(game.players,uid))throw Error('Accès refusé');
    if(game.phase==='closed')return {phase:'closed'};
    if(game.round){
      const spectator=game.out?.some(p=>p.uid===uid)??false;
      const view=spectator?publicRound(game.round):playerRound(game.round,uid);
      return {...view,...summary(game),spectator,
        ...(game.phase==='finished'&&game.owner===uid?{canRematch:true}:{})};
    }
    return {phase:'lobby',locked:game.locked===true,myName:game.players[uid].name,expiresAt:game.createdAt+lobbyMs,names:Object.values(game.players).map(p=>p.name),
      readyCount:Object.values(game.players).filter(p=>p.ready===true).length,myReady:game.players[uid].ready===true,
      host:uid===game.owner,remote:game.inviteVenue===venueId};
  }
  function create(uid,name,onsite=false){
    return newLobby(uid,name,onsite);
  }
  function newLobby(uid,name,onsite,rematchId){
    check(uid,'create',null,onsite);
    const createdAt=clock();
    const game={kind:'comptoir',createdAt,owner:uid,phase:'lobby',players:{[uid]:participant(uid,name)}};
    if(rematchId)game.fromRematch=rematchId;
    store.sweep(createdAt);
    if(uid===ownerUid)game.inviteVenue=venueId;
    for(let i=0;i<10;i++){
      const code=String(randomInt(100000,1000000));
      if(store.read(code))continue;
      store.create(code,game,createdAt);
      return {code,state:state(game,uid)};
    }
    throw Error('Salle indisponible');
  }
  function load(code){
    const row=store.read(code);
    if(row?.game.kind!=='comptoir')throw Error('Salle inconnue');
    const {game}=row;
    if(['lobby','closed','finished'].includes(game.phase)){
      const now=clock();
      const lobby=game.phase!=='finished';
      const since=lobby?game.createdAt:game.finishedAt;
      if(!Number.isSafeInteger(since)||now-since>=(lobby?lobbyMs:resultMs)){
        store.sweep(now);
        throw Error('Salle inconnue');
      }
    }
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
    if(type==='rematch'){
      check(uid,'liveState',game,onsite);
      if(game.phase!=='finished'||game.owner!==uid)throw Error('Accès refusé');
      // Bind retries to this exact successor, even if a six-digit code is recycled.
      if(game.rematch){
        const next=load(game.rematch.code).game;
        if(!game.rematch.id||next.fromRematch!==game.rematch.id||next.owner!==uid||
          next.phase==='closed')throw Error('Revanche indisponible');
        return {code:game.rematch.code,state:read(game.rematch.code,uid,onsite)};
      }
      const id=randomUUID();
      const next=newLobby(uid,game.players[uid].name,onsite,id);
      game.rematch={id,code:next.code};
      store.write(code,version,game);
      return next;
    }
    if(type==='leave'||type==='cancel'){
      check(uid,'liveState',game,onsite);
      if(game.phase!=='lobby'||(type==='cancel')!==(uid===game.owner))throw Error('Accès refusé');
      if(type==='leave'){
        delete game.players[uid];
        store.write(code,version,game);
        return {phase:'left'};
      }
      // Preserve membership for the closure notice until the original lobby expiry.
      game.phase='closed';
      game.players=Object.fromEntries(Object.keys(game.players).map(id=>[id,true]));
      store.write(code,version,game);
      return {phase:'closed'};
    }
    if(type==='lock'||type==='unlock'){
      check(uid,'liveState',game,onsite);
      if(game.phase!=='lobby'||game.owner!==uid)throw Error('Accès refusé');
      game.locked=type==='lock';
      store.write(code,version,game);
      return state(game,uid);
    }
    if(type==='ready'||type==='unready'){
      check(uid,'liveState',game,onsite);
      if(game.phase!=='lobby'||!Object.hasOwn(game.players,uid))throw Error('Accès refusé');
      const player=game.players[uid];
      const ready=type==='ready';
      if((player.ready===true)!==ready){
        player.ready=ready;
        store.write(code,version,game);
      }
      return state(game,uid);
    }
    if(type==='rename'){
      check(uid,'liveState',game,onsite);
      if(game.phase!=='lobby')throw Error('Accès refusé');
      const p=participant(uid,request.name);
      if(Object.values(game.players).some(x=>x.uid!==uid&&x.name.normalize('NFC').toLowerCase()===p.name.toLowerCase()))
        throw Error('Pseudo déjà pris');
      p.ready=game.players[uid].ready===true;
      game.players[uid]=p;
      store.write(code,version,game);
      return state(game,uid);
    }
    check(uid,type,game,onsite);
    if(game.round && (type==='clue'||type==='vote')){
      const number=game.roundNumber??1;
      if((request.roundNumber===undefined?1:request.roundNumber)!==number)
        throw Error('Manche expirée');
      game.roundNumber=number;
      game.out??=[];
      game.stalemates??=0;
    }
    if(type==='join'){
      if(Object.hasOwn(game.players,uid))return state(game,uid);
      if(game.locked)throw Error('Accès refusé');
      const p=participant(uid,request.name);
      if(Object.values(game.players).some(x=>x.name.toLowerCase()===p.name.toLowerCase()))
        throw Error('Pseudo déjà pris');
      game.players={...game.players,[uid]:p};
    }else if(type==='start'){
      game.round=startRound(Object.values(game.players),draw(),now,
        {seconds:request.seconds,tipsy:request.tipsy});
      Object.assign(game,{phase:'playing',roundNumber:1,out:[],stalemates:0});
    }else if(type==='clue'&&game.round){
      game.round=finishClue(game.round,uid,request.turn,now);
    }else if(type==='vote'&&game.round){
      game.round=castVote(game.round,uid,request.ballot,request.target,now);
      if(game.round.phase==='verdict')settle(game,now);
    }else throw Error('Commande invalide');
    store.write(code,version,game);
    if(type==='start')deck?.consume();
    return state(game,uid);
  }
  function tick(code){
    const {game,version}=load(code);
    if(game.phase!=='playing')return;
    const now=clock();
    if(game.resumeAt!=null){
      if(now<game.resumeAt)return;
      const {seats,seconds,eliminated}=game.round;
      const active=seats.filter((_,i)=>i!==eliminated);
      // Rotate the first speaker without dealing new cards.
      active.push(active.shift());
      game.round={seats:active,seconds,turn:0,opened:now,phase:'indices'};
      game.roundNumber++;
      delete game.resumeAt;
      store.write(code,version,game);
      return;
    }
    const updated=tickRound(game.round,now);
    if(updated===game.round)return;
    game.round=updated;
    if(updated.phase==='verdict')settle(game,now);
    store.write(code,version,game);
  }
  // Internal adapter for a separately authorized display, never a player API.
  function display(code){
    const {game}=load(code);
    if(game.phase==='closed')return {phase:'closed'};
    return game.round?{...publicRound(game.round),...summary(game)}:{phase:'lobby',names:Object.values(game.players).map(p=>p.name)};
  }
  return {create,read,act,tick,display};
}
