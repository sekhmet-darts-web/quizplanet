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

// Compare the winning share, not the raw margin: participation can vary.
function portraitHighlights(results,add){
  const shares=new Map();
  for(const {round,totals,verdict} of results){
    if(!totals||verdict==='sans verdict')continue;
    const [yes,no]=totals;
    if(yes+no>=3)shares.set(round,Math.max(yes,no)/(yes+no));
  }
  const labels=new Map();
  if(shares.size<2)return labels;
  const min=Math.min(...shares.values()),max=Math.max(...shares.values());
  if(min===max){
    add('p',max===1?'Unanimité sur chaque portrait départagé.':'Tous les portraits évalués ont autant divisé la table.');
    return labels;
  }
  for(const [share,label] of [[min,'Le plus controversé'],[max,'Le plus consensuel']]){
    const tied=[...shares.values()].filter(value=>value===share).length>1;
    for(const [round,value] of shares)if(value===share)labels.set(round,label+(tied?' · ex æquo':''));
  }
  return labels;
}

export function renderNew(v,add,button,send,draft={}){
  const who=v.kind==='qui-de-nous', dilemma=v.kind==='dilemme';
  const round=v.round;
  const vote=(index,guess)=>send({type:'vote',round,index,guess});
  add('h2',who?v.question:dilemma?'Tu préfères…':v.results?'Les cinq verdicts':v.portrait);
  if(dilemma){
    if(v.phase!=='vote'||v.sent)v.options.forEach((text,i)=>add('p',(i?'B':'A')+' · '+text));
    if(v.score!==undefined)add('p','Ton score · '+v.score);
  }
  if(v.phase==='fin'&&v.personalResult){
    if(dilemma){
      const {correct,played,ties,skipped,missed}=v.personalResult;
      add('strong',played?'Pronostics réussis · '+correct+' / '+played:'Aucun pronostic à évaluer.');
      if(ties||skipped||missed)
        add('p','Hors bilan · Égalités ('+ties+') · Annulations ('+skipped+') · Sans ton vote ('+missed+').');
    }else if(who&&v.seat>=0&&v.personalResult.leads?.length){
      const recap=add('details','');
      add('summary','Mes premières places · '+v.personalResult.leads.length,recap);
      for(const entry of v.personalResult.leads){
        add('h3','Manche '+entry.round+' · '+entry.votes+' voix'+(entry.tied?' · ex æquo':''),recap);
        add('p',entry.question,recap);
      }
    }else if(v.kind==='red-flag'){
      const {agreed,eligible}=v.personalResult;
      add('strong',eligible?'Du même avis que la majorité · '+agreed+' / '+eligible:'Aucun vote à comparer avec une majorité.');
      if(eligible&&eligible<5)add('p','Seuls tes votes sur les portraits départagés comptent ici.');
    }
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
    const highlights=portraitHighlights(v.results??[],add);
    for(const result of v.results??[v.result]){
      if(highlights.has(result.round))add('small',highlights.get(result.round));
      if(v.results)add('p',result.round+' · '+result.portrait);
      add('h3',result.verdict);
      if(result.totals)add('p','Ça passe · '+result.totals[0]+' / Red flag · '+result.totals[1]);
    }
  }
  if(who&&v.phase==='fin'&&v.highlights?.length){
    const recap=add('details','');
    add('summary','Revoir les cinq portraits de la table',recap);
    for(const entry of v.highlights){
      add('h3',entry.round+' · '+entry.question,recap);
      const verdict=entry.skipped?'Moins de trois votes':
        entry.leaders.join(' et ')+' · '+entry.votes+' voix'+(entry.leaders.length>1?' chacun':'');
      add('p',verdict,recap);
    }
  }
  if(dilemma&&v.phase==='fin'&&v.history?.length){
    const recap=add('details','');
    add('summary','Revoir les cinq dilemmes',recap);
    for(const entry of v.history){
      const verdict=entry.skipped?'Moins de trois votes':entry.majority===null?'Égalité':
        'Majorité '+(entry.majority?'B':'A');
      add('h3','Manche '+entry.round+' · '+verdict,recap);
      entry.options.forEach((text,i)=>{
        const tally=entry.skipped?'':' · '+entry.totals[i]+' voix';
        add('p',(i?'B':'A')+' · '+text+tally,recap);
      });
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
