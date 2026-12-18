import {randomInt} from 'node:crypto';
import {roomAccess} from './room-access.mjs';
import {rateLimiter} from './rate-limit.mjs';
import {grandBluff} from './grand-bluff.mjs';
import {aCote} from './a-cote.mjs';

import {quiDeNous} from './qui-de-nous.mjs';
import {redFlag} from './red-flag.mjs';
import {dilemme} from './dilemme.mjs';

const games=new Map([
  ['a-cote',aCote],['grand-bluff',grandBluff],['qui-de-nous',quiDeNous],
  ['dilemme',dilemme],['red-flag',redFlag]
]);

// One in-memory instance per venue. Identity and presence are supplied by
// the authenticated server adapter, never by fields in the request.
export function partyRooms({access,clock=Date.now}){
  const allows=roomAccess(access);
  const {ownerUid,venueId}=access;
  const rooms=new Map();
  const attempts=rateLimiter({limit:10,clock});
  const creations=rateLimiter({limit:3,clock});
  function deny(){throw Error('Table inaccessible');}
  function check(uid,action,room,onsite){
    if(!allows(uid,action,room,onsite))deny();
  }
  function sweep(){
    const now=clock();
    for(const [code,room] of rooms)if(now>=room.expiresAt)rooms.delete(code);
  }
  function checkedName(room,uid,name){
    if(typeof name!=='string'||!name.trim()||name.trim().length>30)deny();
    const clean=name.trim().normalize('NFC');
    if(room.roster.some(p=>p.uid!==uid&&p.name.toLowerCase()===clean.toLowerCase()))deny();
    return clean;
  }
  function add(room,uid,name){
    if(Object.hasOwn(room.players,uid))return;
    if(room.roster.length>=10)deny();
    room.roster.push({uid,name:checkedName(room,uid,name)});
    room.players[uid]=true;
  }
  function create(uid,kind,name,onsite=false){
    check(uid,'create',null,onsite);
    if(!games.has(kind)||!creations.allow(uid))deny();
    sweep();
    if(rooms.size>=1000||Array.from(rooms.values()).some(r=>r.owner===uid&&!['finished','closed'].includes(r.phase)))deny();
    const room={owner:uid,kind,phase:'lobby',players:Object.create(null),roster:[],ready:new Set(),
      expiresAt:clock()+900000};
    if(uid===ownerUid)room.inviteVenue=venueId;
    add(room,uid,name);
    let code;
    do{code=String(randomInt(100000,1000000));}while(rooms.has(code));
    rooms.set(code,room);
    return {code,state:view(room,uid)};
  }
  function load(code){
    const room=rooms.get(code);
    if(!room)deny();
    if(clock()>=room.expiresAt){rooms.delete(code);deny();}
    return room;
  }
  function view(room,uid){
    const info={kind:room.kind,host:uid===room.owner,remote:room.inviteVenue===venueId};
    if(!room.engine)return {...info,phase:'lobby',readyCount:room.ready.size,myReady:room.ready.has(uid),locked:room.locked===true,myName:room.roster.find(p=>p.uid===uid).name,names:room.roster.map(p=>p.name),expiresAt:room.expiresAt};
    const state=room.engine.phone(uid);
    if(state.phase==='fin'&&room.phase!=='finished'){
      room.phase='finished';
      room.expiresAt=clock()+86400000;
    }
    return {...info,...state};
  }
  function act(code,uid,request,onsite=false){
    const {type}=request;
    if(type==='join'&&!attempts.allow(uid))deny();
    const room=load(code);
    if(room.phase==='closed'){
      check(uid,'liveState',room,onsite);
      if(type!=='liveState')deny();
      return {phase:'closed',kind:room.kind};
    }
    if(type==='rematch'){
      check(uid,'liveState',room,onsite);
      if(room.phase!=='finished'||room.owner!==uid)deny();
      // A retry can recover only this result's own lobby, even if a code is reused.
      const prior=room.rematch;
      const lobby=prior&&rooms.get(prior.code);
      if(lobby&&lobby.origin===prior.token&&clock()<lobby.expiresAt&&lobby.phase==='lobby'){
        check(uid,'liveState',lobby,onsite);
        return {code:prior.code,state:view(lobby,uid)};
      }
      const next=create(uid,room.kind,room.roster.find(p=>p.uid===uid).name,onsite);
      const token=Symbol();
      rooms.get(next.code).origin=token;
      room.rematch={code:next.code,token};
      return next;
    }
    if(type==='ready'||type==='unready'){
      check(uid,'liveState',room,onsite);
      if(room.phase!=='lobby'||request.kind!==room.kind)deny();
      if(type==='ready')room.ready.add(uid);
      else room.ready.delete(uid);
      return view(room,uid);
    }
    if(type==='changeGame'){
      check(uid,'start',room,onsite);
      if(!games.has(request.kind))deny();
      if(room.kind!==request.kind)room.ready.clear();
      room.kind=request.kind;
      return view(room,uid);
    }
    if(type==='lock'||type==='unlock'){
      check(uid,'liveState',room,onsite);
      if(room.phase!=='lobby'||room.owner!==uid)deny();
      room.locked=type==='lock';
      return view(room,uid);
    }
    if(type==='rename'){
      check(uid,'liveState',room,onsite);
      if(room.phase!=='lobby')deny();
      const player=room.roster.find(p=>p.uid===uid);
      player.name=checkedName(room,uid,request.name);
      return view(room,uid);
    }
    if(type==='cancel'||type==='leave'){
      check(uid,'liveState',room,onsite);
      if(room.phase!=='lobby')deny();
      if(type==='cancel'){
        if(uid!==room.owner)deny();
        // Keep only membership for the closure notice until the original expiry.
        room.ready.clear();
        room.phase='closed';
        room.roster=[];
        return {phase:'closed',kind:room.kind};
      }
      if(uid===room.owner)deny();
      room.roster=room.roster.filter(player=>player.uid!==uid);
      room.ready.delete(uid);
      delete room.players[uid];
      return {phase:'left',kind:room.kind};
    }
    if(type==='join'){
      check(uid,'join',room,onsite);
      if(room.locked&&!Object.hasOwn(room.players,uid))deny();
      add(room,uid,request.name);
    }else if(type==='start'){
      check(uid,'start',room,onsite);
      room.engine=games.get(room.kind)(room.roster,{clock});
      room.ready.clear();
      room.phase='playing';
      room.expiresAt=clock()+7200000;
    }else{
      check(uid,'liveState',room,onsite);
      if(room.phase==='playing'){
        room.engine.tick?.();
        if(room.engine.display().phase==='fin')view(room,uid);
        else room.expiresAt=clock()+7200000;
      }
      if(type!=='liveState'){
        if(room.phase!=='playing')deny();
        room.engine.act(uid,request);
      }
    }
    return view(room,uid);
  }
  // Internal only, called after separate authorization of the TV.
  function display(code){
    const room=load(code);
    if(room.phase==='closed')return {phase:'closed'};
    return room.engine?room.engine.display():{phase:'lobby',names:room.roster.map(p=>p.name)};
  }
  return {create,act,display,sweep};
}
