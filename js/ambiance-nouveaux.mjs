// The draft belongs to this phone only. Never send a partial choice.
function dilemmaVote(v,add,button,vote,draft){
  const labels=['A','B'];
  add('small','1 / 2 · Ton choix');
  const choices=v.options.map((text,i)=>button(labels[i]+' · '+text,()=>select(i),true));
  const prompt=add('small','2 / 2 · Choisis d’abord une option');
  const guesses=labels.map((label,i)=>button('Majorité '+label,()=>{
    if(draft.round===v.round&&[0,1].includes(draft.index))vote(draft.index,Boolean(i));
  }));
  function select(index){
    draft.round=v.round;
    draft.index=index;
    choices.forEach((b,i)=>b.setAttribute?.('aria-pressed',String(i===index)));
    prompt.textContent='2 / 2 · Tu choisis '+labels[index]+'. Que va choisir la majorité ?';
    for(const b of guesses)b.hidden=false;
  }
  for(const b of guesses)b.hidden=true;
  if(draft.round===v.round&&[0,1].includes(draft.index))select(draft.index);
  add('p','Ton pronostic valide le vote. Un bon pronostic rapporte un point. Égalité, zéro point.');
}

export function renderNew(v,add,button,send,draft={}){
  const who=v.kind==='qui-de-nous', dilemma=v.kind==='dilemme';
  const round=v.round;
  const vote=(index,guess)=>send({type:'vote',round,index,guess});
  add('h2',who?v.question:dilemma?'Tu préfères…':v.results?'Les cinq verdicts':v.portrait);
  if(dilemma){
    if(v.phase!=='vote'||v.sent)v.options.forEach((text,i)=>add('p',(i?'B':'A')+' · '+text));
    add('p','Ton score · '+v.score);
  }
  if(v.phase==='vote'){
    add('p',v.received+' vote'+(v.received===1?'':'s')+' reçu'+(v.received===1?'':'s'));
    if(v.sent){add('p','Vote enregistré. Les autres jouent encore.');return;}
    if(who){
      add('p','Désigne une autre personne. Chaque voix reçue lui donne un point.');
      v.names.forEach((name,i)=>{if(i!==v.seat)button(name,()=>vote(i));});
    }else if(dilemma)dilemmaVote(v,add,button,vote,draft);
    else{
      add('p','Ce défaut te ferait fuir ? Vote en secret, puis compare ton avis à celui de la table.');
      v.options.forEach((option,i)=>button(option,()=>vote(i),i===1));
    }
    return;
  }
  if(v.skipped||v.result?.skipped)add('p','Moins de trois votes. Manche annulée.');
  else if(who){
    const ranks=v.names.map((name,i)=>({name,total:v.scores[i],votes:v.totals[i]}))
      .sort((a,b)=>b.votes-a.votes||b.total-a.total);
    add('h3','En tête de la manche · '+ranks.filter(r=>r.votes===ranks[0].votes).map(r=>r.name).join(' et '));
    if(v.phase!=='fin')for(const r of ranks)add('p',r.name+' · +'+r.votes+' · total '+r.total);
  }else if(dilemma){
    const {majority,totals}=v.result;
    add('h3',majority===null?'Égalité':'Majorité '+(majority?'B':'A'));
    add('p','A · '+totals[0]+' votes / B · '+totals[1]+' votes');
  }else{
    if(v.results){
      const count=label=>v.results.filter(r=>r.verdict===label).length;
      add('strong',count('red flag')+' / '+v.results.length+' red flags');
      add('p',count('ça passe')+' acceptés · '+count('partagés')+' égalités · '+count('sans verdict')+' sans verdict');
    }
    for(const result of v.results??[v.result]){
      if(v.results)add('p',result.round+' · '+result.portrait);
      add('h3',result.verdict);
      if(result.totals)add('p','Ça passe · '+result.totals[0]+' / Red flag · '+result.totals[1]);
    }
  }
  if(v.phase==='fin'&&v.winners){
    add('h3',v.winners.length?'Victoire · '+v.winners.join(' et '):'Aucun point marqué');
    if(v.scores){
      add('h2','Classement final');
      const rows=v.names.map((name,i)=>({name,score:v.scores[i],votes:v.totals?.[i]}))
        .sort((a,b)=>b.score-a.score);
      let rank=1;
      rows.forEach(({name,score,votes},i)=>{
        if(i&&rows[i-1].score!==score)rank=i+1;
        const gain=who&&votes!==undefined?' (+'+votes+')':'';
        add('p',rank+'. '+name+' · '+score+' point'+(score>1?'s':'')+gain);
      });
    }
  }
  if(v.canAdvance)button('Manche suivante',()=>send({type:'suite',round}));
}
