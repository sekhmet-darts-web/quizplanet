// Server-only state. The room supplies the roster, narrator and verified UID.
// Render names and anecdote as text. Never send the state object to a client.
export function startBluff(players, narrator=0) {
  if (!Array.isArray(players) || players.length<3 ||
      !Number.isInteger(narrator) || narrator<0 || narrator>=players.length)
    throw Error('Table invalide');
  const seats=Array.from(players,p=>{
    if (typeof p?.uid!=='string' || !p.uid.trim() ||
        typeof p.name!=='string' || !p.name.trim() || p.name.trim().length>30)
      throw Error('Joueur invalide');
    return {uid:p.uid,name:p.name.trim()};
  });
  if (new Set(seats.map(p=>p.uid)).size!==seats.length ||
      new Set(seats.map(p=>p.name.toLowerCase())).size!==seats.length)
    throw Error('Doublon');
  return {phase:'story',seats,narrator};
}

function seatOf(state,uid){
  const seat=state.seats.findIndex(p=>p.uid===uid);
  if(seat===-1)throw Error('Joueur inconnu');
  return seat;
}

export function tellStory(state,uid,story,trueStory){
  if(seatOf(state,uid)!==state.narrator || state.phase!=='story')
    throw Error('Récit refusé');
  if(typeof story!=='string'||!story.trim()||story.trim().length>280||typeof trueStory!=='boolean')
    throw Error('Anecdote invalide');
  return {...state,phase:'vote',story:story.trim(),trueStory,votes:state.seats.map(()=>null)};
}

export function guessBluff(state,uid,guess){
  const seat=seatOf(state,uid);
  if(state.phase!=='vote'||seat===state.narrator||typeof guess!=='boolean'||state.votes[seat]!==null)
    throw Error('Vote refusé');
  const votes=state.votes.slice();
  votes[seat]=guess;
  if(votes.some((v,i)=>i!==state.narrator&&v===null))return {...state,votes};

  // One point per correct guess. The storyteller scores once per fooled player.
  const points=votes.map(v=>Number(v===state.trueStory));
  const fooled=points.length-1-points.reduce((a,b)=>a+b,0);
  points[state.narrator]=fooled;
  const {votes:discard,...result}=state;
  return {...result,phase:'reveal',points};
}

export function publicBluff(state){
  const {phase,seats,narrator}=state;
  return {
    phase,names:seats.map(p=>p.name),narrator,
    ...(phase==='story'?{}:{story:state.story}),
    ...(phase==='vote'?{received:state.votes.filter(v=>v!==null).length}:{}),
    ...(phase==='reveal'?{trueStory:state.trueStory,fooled:state.points[narrator]}:{})
  };
}

export function playerBluff(state,uid){
  const seat=seatOf(state,uid);
  return {...publicBluff(state),seat,
    ...(state.phase==='vote'&&seat!==state.narrator?{hasVoted:state.votes[seat]!==null}:{}),
    ...(state.phase==='reveal'?{points:state.points[seat]}:{})};
}

// One turn per narrator, in the order supplied by the room. Keep individual
// scores private so the display cannot expose guesses through score changes.
export function grandBluff(players){
  let state=startBluff(players);
  const roster=state.seats;
  const scores=roster.map(()=>0);
  let round=1;
  function summary(view){
    view.round=round;
    if(state.phase==='reveal'&&round===roster.length){
      view.phase='fin';
      const best=Math.max(...scores);
      view.winners=view.names.filter((_,seat)=>scores[seat]===best);
    }
    return view;
  }
  function display(){
    return summary(publicBluff(state));
  }
  function phone(uid){
    const view=summary(playerBluff(state,uid));
    view.score=scores[view.seat];
    if(view.phase==='reveal')view.canAdvance=view.seat===0;
    return view;
  }
  function act(uid,request){
    const seat=seatOf(state,uid);
    if(request?.round!==round)throw Error('Manche expirée');
    switch(request.type){
      case 'story':
        state=tellStory(state,uid,request.story,request.trueStory);
        break;
      case 'vote':
        state=guessBluff(state,uid,request.guess);
        if(state.phase==='reveal')
          state.points.forEach((value,i)=>{scores[i]+=value;});
        break;
      case 'suite':
        if(seat!==0||state.phase!=='reveal'||round>=roster.length)
          throw Error('Transition refusée');
        state=startBluff(roster,round);
        round++;
        break;
      default:
        throw Error('Commande refusée');
    }
    return phone(uid);
  }
  return {act,phone,display};
}
