const games={
  'a-cote':'Complètement à côté',
  'grand-bluff':'Le Grand Bluff',
  'qui-de-nous':'Qui de nous ?',
  dilemme:'Le Dilemme',
  'red-flag':'Red Flag'
};

export function renderGame(v,add,button,send,renderNew){
  const {round,phase}=v;
  if(phase==='lobby'){
    add('h2',v.names.length+' / 10 à table');
    add('p',v.names.join(' · '));
    add('p',v.remote?'Sur invitation, même à distance.':'Accès sur place uniquement.');
    if(v.host)button('Lancer la partie',()=>send({type:'start'})).disabled=v.names.length<3;
    else add('p','L’hôte lance la partie dès que tout le monde est là.');
    return;
  }
  if(v.kind==='a-cote'){
    if(phase==='choix'||phase==='vote'){
      add('h2',phase==='choix'?v.situation:'Vote pour ta phrase préférée');
      if(v.sent)add('p',phase==='choix'?'Carte jouée.':'Vote enregistré.');
      else if(phase==='choix'){
        add('p','Touche une carte pour compléter la phrase. Garde ta main secrète.');
        v.hand.forEach((card,index)=>button(card,()=>send({type:'choix',round,index}),true));
      }else v.lines.forEach((line,index)=>{
        if(index!==v.own)button(line,()=>send({type:'vote',round,index}),true);
      });
      add('p',v.received+' / '+v.names.length+' réponses reçues');
    }else{
      add('h2',v.skipped?'Manche annulée · '+v.skipped:'Les révélations');
      for(const row of v.results){
        add('small',row.name+' · +'+row.points);
        add('p',row.line);
      }
      add('h2','Scores');
      v.names.forEach((name,i)=>add('p',name+' · '+v.scores[i]));
    }
  }else if(v.kind==='grand-bluff'){
    const mine=v.seat===v.narrator;
    add('h2',mine?'À toi de raconter !':v.names[v.narrator]+' raconte');
    if(phase==='story'){
      if(!mine)add('p','Une anecdote se prépare…');
      else{
        if(v.inspiration)add('p','Besoin d’une idée ? '+v.inspiration);
        const label=add('label','Ton anecdote · 280 caractères maximum');
        const field=add('textarea','',label);
        field.maxLength=280;
        field.required=true;
        add('p','Envoie ton récit en indiquant sa nature en secret.');
        for(const trueStory of [true,false])button(trueStory?'Histoire vraie':'Bluff',()=>{
          field.value=field.value.trim();
          if(field.reportValidity())send({type:'story',round,story:field.value,trueStory});
        });
      }
    }else{
      add('p',v.story);
      if(phase==='vote'){
        if(!mine&&!v.hasVoted)for(const guess of [true,false])
          button(guess?'Je le crois !':'C’est du bluff !',()=>send({type:'vote',round,guess}));
        if(v.hasVoted)add('p','Vote enregistré.');
        add('p',v.received+' / '+(v.names.length-1)+' votes reçus');
      }else{
        add('strong',v.trueStory?'C’était vrai !':'C’était du bluff !');
        add('p','Personnes piégées · '+v.fooled);
        add('p','Ton gain · +'+v.points);
      }
    }
    add('small','Ton score · '+v.score);
  }else return renderNew(v,add,button,send);
  if(phase==='fin')add('h2',v.winners.length?'Victoire · '+v.winners.join(' et '):'Aucun point marqué');
  else if(v.canAdvance)button('Manche suivante',()=>send({type:'suite',round}));
  else if(phase==='reveal')add('p','L’hôte va lancer la suite.');
}

export function roomKey(game){
  return Object.hasOwn(games,game)?'qp-ambiance-'+game:'qp-ambiance';
}

export function mount(getToken,renderNew){
  const area=document.querySelector('#play'),title=document.querySelector('#title');
  const notice=document.querySelector('#notice'),room=document.querySelector('#room');
  let requested=new URLSearchParams(location.search).get('game');
  let key=roomKey(requested);
  let code=sessionStorage.getItem(key),timer,busy=false,previous='',clock,deadline,offset=0;
  let generation=0,ended=false,pending;
  function add(tag,text,parent=area){
    const el=document.createElement(tag);
    el.textContent=text;
    parent.append(el);
    return el;
  }
  function button(label,action,alt=false){
    const b=add('button',label);
    if(alt)b.className='alt';
    b.onclick=action;
    return b;
  }
  function clear(){
    area.replaceChildren();
    room.textContent='';
    previous='';
    clock=null;
    clearTimeout(timer);
  }
  function leave(){
    generation++;
    sessionStorage.removeItem(key);
    code=null;
    ended=false;
    notice.textContent='';
    enter();
  }
  function enter(){
    clear();
    title.textContent='Jeux d’ambiance';
    const name=add('input','',add('label','Ton pseudo'));
    name.required=true;
    name.maxLength=30;
    const select=add('select','',add('label','Choisis un jeu'));
    for(const [kind,label] of Object.entries(games))select.add(new Option(label,kind));
    if(Object.hasOwn(games,requested)){
      select.value=requested;
      title.textContent=games[requested];
      select.onchange=()=>{title.textContent=games[select.value];};
    }
    function submit(create){
      name.value=name.value.trim();
      if(!name.reportValidity())return;
      if(create)send({type:'create',kind:select.value,name:name.value});
      else if(pin.reportValidity())send({type:'join',name:name.value,code:pin.value});
    }
    button('Créer une table',()=>submit(true));
    const pin=add('input','',add('label','Code à 6 chiffres pour une table existante'));
    pin.inputMode='numeric';
    pin.maxLength=6;
    pin.pattern='[0-9]{6}';
    pin.required=true;
    button('Rejoindre',()=>submit(false),true);
    button('Reprendre ma partie',()=>{if(pin.reportValidity())send({type:'liveState',code:pin.value});},true);
  }
  function countdown(){
    if(clock)clock.textContent=Math.max(0,Math.ceil((deadline-Date.now()-offset)/1000))+' s';
  }
  function render(v){
    const signature=JSON.stringify(v);
    if(signature===previous)return;
    clear();
    title.textContent=games[v.kind];
    room.textContent='TABLE '+code;
    if(v.phase==='lobby')add('strong',code);
    else add('small','Manche '+v.round);
    deadline=v.deadline??v.expiresAt;
    if(deadline!=null){
      if(v.phase==='lobby')add('small','Invitation valable encore');
      clock=add('time','');
      countdown();
    }
    renderGame(v,add,button,send,renderNew);
    ended=v.phase==='fin';
    if(ended)button('Retour aux jeux',leave,true);
    previous=signature;
  }
  async function send(command){
    if(document.hidden)return;
    if(busy){
      if(busy==='liveState'&&command.type!=='liveState'&&!pending)pending=command;
      return;
    }
    busy=command.type;
    const current=generation;
    const poll=command.type==='liveState';
    clearTimeout(timer);
    let delay=1500;
    try{
      const token=await getToken();
      if(!token)throw Error();
      const response=await fetch('/api/party',{method:'POST',redirect:'error',cache:'no-store',
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({code,...command}),signal:AbortSignal.timeout(9000)});
      if(!response.ok)throw Object.assign(Error(),{status:response.status});
      const data=await response.json();
      if(current!==generation)return;
      offset=(Date.parse(response.headers.get('date'))||Date.now())-Date.now();
      code=data.code??command.code??code;
      const state=data.state??data;
      if(Object.hasOwn(games,state.kind)){
        requested=state.kind;
        key=roomKey(state.kind);
        if(new URLSearchParams(location.search).get('game')!==state.kind)
          history.replaceState(null,'','?game='+state.kind);
      }
      sessionStorage.setItem(key,code);
      if(document.hidden)return;
      notice.textContent='';
      render(data.state??data);
    }catch(error){
      if(current!==generation)return;
      const manual=poll&&[401,403].includes(error.status);
      delay=manual?0:error.status===429?60000:4000;
      notice.textContent=error.status===429?'Trop de tentatives. Patiente une minute.':
        error.status===403?'Action refusée. Vérifie le code, ton pseudo et ta connexion au bar.':'Connexion indisponible.';
      if(code){
        clear();
        if(manual)button('Réessayer',()=>send({type:'liveState'}));
        else add('p','Actualisation automatique en attente…');
        button('Retour aux jeux',leave,true);
      }
    }finally{
      busy=false;
      const next=pending;
      pending=null;
      if(next&&current===generation&&delay===1500&&!ended&&!document.hidden)return send(next);
      if(code&&!ended&&!document.hidden&&delay&&current===generation)
        timer=setTimeout(()=>send({type:'liveState'}),delay);
    }
  }
  setInterval(countdown,250);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pending=null;if(code)clear();}
    else if(code)send({type:'liveState'});
  });
  if(code)send({type:'liveState'});
  else enter();
}
