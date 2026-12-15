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
  function add(room,uid,name){
    if(Object.hasOwn(room.players,uid))return;
    if(typeof name!=='string'||!name.trim()||name.trim().length>30||room.roster.length>=10)deny();
    const clean=name.trim().normalize('NFC');
    if(room.roster.some(p=>p.name.toLowerCase()===clean.toLowerCase()))deny();
    room.roster.push({uid,name:clean});
    room.players[uid]=true;
  }
  function create(uid,kind,name,onsite=false){
    check(uid,'create',null,onsite);
    if(!games.has(kind)||!creations.allow(uid))deny();
    sweep();
    if(rooms.size>=1000||Array.from(rooms.values()).some(r=>r.owner===uid&&r.phase!=='finished'))deny();
    const room={owner:uid,kind,phase:'lobby',players:Object.create(null),roster:[],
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
    if(!room.engine)return {...info,phase:'lobby',names:room.roster.map(p=>p.name),expiresAt:room.expiresAt};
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
    if(type==='join'){
      check(uid,'join',room,onsite);
      add(room,uid,request.name);
    }else if(type==='start'){
      check(uid,'start',room,onsite);
      room.engine=games.get(room.kind)(room.roster,{clock});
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
    return room.engine?room.engine.display():{phase:'lobby',names:room.roster.map(p=>p.name)};
  }
  return {create,act,display,sweep};
}
