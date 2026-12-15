// Only use the authenticated phone projection. Local choices live for one render.
export function renderNew(v,add,button,send){
  const who=v.kind==='qui-de-nous', dilemma=v.kind==='dilemme';
  const round=v.round;
  const vote=(index,guess)=>send({type:'vote',round,index,guess});
  add('h2',who?v.question:dilemma?'Tu préfères…':v.portrait);
  if(dilemma){
    add('p','A · '+v.options[0]);
    add('p','B · '+v.options[1]);
    add('p','Ton score · '+v.score);
  }
  if(v.phase==='vote'){
    add('p',v.received+' vote'+(v.received===1?'':'s')+' reçu'+(v.received===1?'':'s'));
    if(v.sent){add('p','Vote enregistré. Les autres jouent encore.');return;}
    if(who){
      add('p','Désigne une autre personne à table.');
      v.names.forEach((name,i)=>{if(i!==v.seat)button(name,()=>vote(i));});
    }else if(dilemma){
      add('p','Gagne un point en devinant la majorité. En cas d’égalité, personne ne marque.');
      for(const [i,label] of ['A','B'].entries()){
        add('h3','Je choisis '+label);
        button('Je prédis une majorité A',()=>vote(i,false));
        button('Je prédis une majorité B',()=>vote(i,true));
      }
    }else v.options.forEach((option,i)=>button(option,()=>vote(i)));
    return;
  }
  if(v.skipped||v.result?.skipped)add('p','Moins de trois votes. Manche annulée.');
  else if(who){
    v.names.forEach((name,i)=>add('p',name+' · '+v.totals[i]+' sur cette manche · total '+v.scores[i]));
  }else if(dilemma){
    const {majority,totals}=v.result;
    add('h3',majority===null?'Égalité':'Majorité '+(majority?'B':'A'));
    add('p','A · '+totals[0]+' votes / B · '+totals[1]+' votes');
  }else{
    for(const result of v.results??[v.result]){
      if(v.results)add('p',result.round+' · '+result.portrait);
      add('h3',result.verdict);
      if(result.totals)add('p','Ça passe · '+result.totals[0]+' / Red flag · '+result.totals[1]);
    }
  }
  if(v.phase==='fin'&&v.winners)add('h3',v.winners.length?'Victoire · '+v.winners.join(' et '):'Aucun point marqué');
  if(v.canAdvance)button('Manche suivante',()=>send({type:'suite',round}));
}
