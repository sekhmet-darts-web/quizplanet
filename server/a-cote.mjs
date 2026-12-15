import {randomInt} from 'node:crypto';
import {situations,repliques} from './a-cote-cartes.mjs';

function mix(items){
  const copy=items.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=randomInt(i+1);
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

// Server only. Pass the authenticated uid separately from the request.
// Never serialize internal hands, the draw pile or individual votes.
export function aCote(players){
  if(!Array.isArray(players)||players.length<3||players.length>10||
    !players.every(p=>typeof p?.uid==='string'&&p.uid.trim()&&
      typeof p.name==='string'&&p.name.trim()&&p.name.length<=30)||
    new Set(players.map(p=>p.uid)).size!==players.length||
    new Set(players.map(p=>p.name.trim().toLowerCase())).size!==players.length)
    throw Error('Table invalide');
  const ids=players.map(p=>p.uid), names=players.map(p=>p.name.trim());
  const prompts=mix(situations), deck=mix(repliques);
  const hands=ids.map(()=>deck.splice(0,5)),scores=ids.map(()=>0);
  let round=1, phase='choix', choices=[], votes=[], results=[];
  function seat(uid){
    const i=ids.indexOf(uid);
    if(i===-1)throw Error('Accès refusé');
    return i;
  }
  function display(){
    const view={round,phase,situation:prompts[round-1],names:names.slice(),scores:scores.slice()};
    if(phase==='choix')view.received=choices.length;
    if(phase==='vote'){
      view.received=votes.length;
      view.lines=choices.map(c=>view.situation.replace('___',c.card));
    }
    if(phase==='verdict'||phase==='fin')view.results=structuredClone(results);
    if(phase==='fin')view.winners=names.filter((_,i)=>scores[i]===Math.max(...scores));
    return view;
  }
  function phone(uid){
    const i=seat(uid);
    const v=display();
    if(phase==='choix'){
      v.sent=choices.some(c=>c.i===i);
      if(!v.sent)v.hand=hands[i].slice();
    }
    if(phase==='vote'){
      v.sent=votes.some(b=>b.i===i);
      v.own=choices.findIndex(c=>c.i===i);
    }
    if(phase==='verdict')v.canAdvance=i===0;
    return v;
  }
  function act(uid,request){
    const i=seat(uid);
    if(request?.round!==round)throw Error('Manche expirée');
    const {type,index}=request;
    if(phase==='choix'&&type==='choix'){
      if(!Number.isInteger(index)||index<0||index>=5||choices.some(c=>c.i===i))
        throw Error('Carte refusée');
      choices.push({i,card:hands[i][index]});
      if(round<5)hands[i][index]=deck.pop();
      if(choices.length===ids.length){
        choices=mix(choices);
        phase='vote';
      }
    }else if(phase==='vote'&&type==='vote'){
      if(!Number.isInteger(index)||!choices[index]||choices[index].i===i||votes.some(b=>b.i===i))
        throw Error('Vote refusé');
      votes.push({i,index});
      if(votes.length===ids.length){
        results=choices.map(({i,card},j)=>{
          const points=votes.filter(b=>b.index===j).length;
          scores[i]+=points;
          return {name:names[i],line:prompts[round-1].replace('___',card),points};
        });
        votes=[];
        choices=[];
        phase=round===5?'fin':'verdict';
      }
    }else if(phase==='verdict'&&type==='suite'&&i===0){
      round++;
      results=[];
      phase='choix';
    }else throw Error('Commande refusée');
    return phone(uid);
  }
  return {display,phone,act};
}
