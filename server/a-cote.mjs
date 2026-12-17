import {randomInt} from 'node:crypto';
import {situations,repliques} from './a-cote-cartes.mjs';

const CHOICE_AND_VOTE_MS=120_000;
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
export function aCote(players,{clock=Date.now}={}){
  if(!Array.isArray(players)||players.length<3||players.length>10||
    !players.every(p=>typeof p?.uid==='string'&&p.uid.trim()&&
      typeof p.name==='string'&&p.name.trim()&&p.name.length<=30)||
    new Set(players.map(p=>p.uid)).size!==players.length||
    new Set(players.map(p=>p.name.trim().toLowerCase())).size!==players.length)
    throw Error('Table invalide');
  const ids=players.map(p=>p.uid), names=players.map(p=>p.name.trim());
  const prompts=mix(situations), deck=mix(repliques);
  const hands=ids.map(()=>deck.splice(0,5)),scores=ids.map(()=>0);
  const exchanged=new Set();
  let round=1, phase='choix', choices=[], votes=[], results=[];
  const bestLines=[];
  const notebooks=ids.map(()=>[]);
  let deadline=nowMs()+CHOICE_AND_VOTE_MS, skipped=null;
  function nowMs(){
    const t=clock();
    if(!Number.isSafeInteger(t))throw Error('Horloge invalide');
    return t;
  }
  function verdict(now,reason=null){
    skipped=reason;
    // Do not publish a lone ballot through score changes.
    results=reason?[]:choices.map(({i,card},j)=>{
      const points=votes.filter(b=>b.index===j).length;
      scores[i]+=points;
      const line=prompts[round-1].replace('___',card);
      notebooks[i].push({round,line,points});
      return {name:names[i],line,points};
    });
    // Keep only lines already revealed in a valid verdict.
    for(const {name,line,points} of results){
      const record=bestLines[0]?.points??0;
      if(!points||points<record)continue;
      if(points>record)bestLines.length=0;
      bestLines.push({round,name,line,points});
    }
    votes=[];
    choices=[];
    phase=round===5?'fin':'verdict';
    deadline=phase==='fin'?null:now+8000;
  }
  function closeChoices(now){
    // With only two entries, each author could identify the other's line.
    if(choices.length<3)return verdict(now,'choix insuffisants');
    choices=mix(choices);
    phase='vote';
    deadline=now+CHOICE_AND_VOTE_MS;
  }
  function advance(now){
    round++;
    results=[];
    skipped=null;
    phase='choix';
    deadline=now+CHOICE_AND_VOTE_MS;
  }
  function expire(now){
    if(deadline===null||now<deadline)return;
    // One transition per tick gives the next phase its full duration.
    if(phase==='choix')closeChoices(now);
    else if(phase==='vote')verdict(now,votes.length<2?'votes insuffisants':null);
    else if(phase==='verdict')advance(now);
  }
  function tick(){expire(nowMs());}
  function seat(uid){
    const i=ids.indexOf(uid);
    if(i===-1)throw Error('Accès refusé');
    return i;
  }
  function display(){
    const view={round,phase,deadline,situation:prompts[round-1],names:names.slice(),scores:scores.slice()};
    if(phase==='choix')view.received=choices.length;
    if(phase==='vote'){
      view.received=votes.length;
      view.lines=choices.map(c=>view.situation.replace('___',c.card));
    }
    if(phase==='verdict'||phase==='fin')view.results=structuredClone(results);
    if(skipped)view.skipped=skipped;
    if(phase==='fin'){
      view.winners=scores.some(Boolean)?names.filter((_,i)=>scores[i]===Math.max(...scores)):[];
      view.bestLines=structuredClone(bestLines);
    }
    return view;
  }
  function phone(uid){
    const i=seat(uid);
    const v=display();
    if(phase==='choix'){
      v.sent=choices.some(c=>c.i===i);
      if(!v.sent){
        v.hand=hands[i].slice();
        v.canExchange=!exchanged.has(i);
      }
    }
    if(phase==='vote'){
      v.sent=votes.some(b=>b.i===i);
      v.own=choices.findIndex(c=>c.i===i);
    }
    if(phase==='verdict')v.canAdvance=i===0;
    if(phase==='fin')v.myLines=structuredClone(notebooks[i]);
    return v;
  }
  function act(uid,request){
    const i=seat(uid);
    const now=nowMs();
    expire(now);
    if(request?.round!==round)throw Error('Manche expirée');
    const {type,index}=request;
    if(phase==='choix'&&(type==='choix'||type==='exchange')){
      if(!Number.isInteger(index)||index<0||index>=5||choices.some(c=>c.i===i))
        throw Error('Carte refusée');
      if(type==='exchange'){
        if(exchanged.has(i)||!deck.length)throw Error('Échange refusé');
        exchanged.add(i);
        hands[i][index]=deck.pop();
        return phone(uid);
      }
      choices.push({i,card:hands[i][index]});
      if(round<5)hands[i][index]=deck.pop();
      if(choices.length===ids.length)closeChoices(now);
    }else if(phase==='vote'&&type==='vote'){
      if(!Number.isInteger(index)||!choices[index]||choices[index].i===i||votes.some(b=>b.i===i))
        throw Error('Vote refusé');
      votes.push({i,index});
      if(votes.length===ids.length)verdict(now);
    }else if(phase==='verdict'&&type==='suite'&&i===0){
      advance(now);
    }else throw Error('Commande refusée');
    return phone(uid);
  }
  return {display,phone,act,tick};
}
