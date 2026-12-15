// Server-only first round. Pass authenticated seats, trusted time and a private
// word pair. Never serialize the round itself to players or to the TV.
import {randomInt} from 'node:crypto';

function shuffled(items) {
  const result = items.slice();
  for (let i=result.length-1; i>0; i--) {
    const j=randomInt(i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

export function startRound(players, pair, now, {seconds=30, tipsy=1}={}) {
  if (!Array.isArray(players) || players.length<4 ||
      !players.every(p=>typeof p?.uid==='string' && p.uid.trim() &&
        typeof p.name==='string' && p.name.trim()) ||
      new Set(players.map(p=>p.uid)).size!==players.length)
    throw Error('Joueurs invalides');
  if (!Number.isInteger(tipsy) || tipsy<1 || players.length-tipsy-1<=tipsy)
    throw Error('Répartition invalide');
  if (!Array.isArray(pair) || pair.length!==2 ||
      !pair.every(w=>typeof w==='string' && w.trim()) ||
      pair[0].trim().localeCompare(pair[1].trim(),'fr',{sensitivity:'base'})===0)
    throw Error('Paire invalide');
  if (![15,30,45,60,null].includes(seconds) || !Number.isSafeInteger(now))
    throw Error('Durée invalide');
  const [main,other]=shuffled(pair);
  const cards=shuffled(players.map((_,i)=>i===0
    ? {role:'Inconnu du comptoir',word:null}
    : i<=tipsy ? {role:'Client bourré',word:other}
    : {role:'Pilier de bar',word:main}));
  const seats=shuffled(players).map(({uid,name},i)=>({uid,name,card:cards[i]}));
  return {seats,seconds,turn:0,opened:now,phase:'indices'};
}

export function publicRound(round) {
  const speaking=round.phase==='indices';
  return {
    phase:round.phase,
    names:round.seats.map(p=>p.name),
    speaker:speaking?round.turn:null,
    deadline:speaking && round.seconds!==null?round.opened+round.seconds*1000:null
  };
}

export function playerRound(round,uid) {
  const seat=round.seats.findIndex(p=>p.uid===uid);
  if (seat<0) throw Error('Joueur inconnu');
  // A word holder must work out which group they belong to.
  return {...publicRound(round),seat,word:round.seats[seat].card.word};
}

function next(round,now) {
  const turn=round.turn+1;
  return {...round,turn,opened:now,phase:turn===round.seats.length?'vote':'indices'};
}

// A delayed server tick never consumes the next speaker's time.
export function tickRound(round,now) {
  if (!Number.isSafeInteger(now)) throw Error('Horloge invalide');
  const {deadline}=publicRound(round);
  return deadline!==null && now>=deadline?next(round,now):round;
}

export function finishClue(round,uid,turn,now) {
  if (round.phase!=='indices' || turn!==round.turn || round.seats[turn].uid!==uid)
    throw Error('Tour invalide');
  if (!Number.isSafeInteger(now) || now<round.opened) throw Error('Horloge invalide');
  return next(round,now);
}
