const games={
  'a-cote':'Complètement à côté',
  'grand-bluff':'Le Grand Bluff',
  'qui-de-nous':'Qui de nous ?',
  dilemme:'Le Dilemme',
  'red-flag':'Red Flag'
};

const rules={
  'a-cote':'Complète la phrase avec une carte, puis vote pour une autre phrase. Tu as 2 min pour chaque étape. Dès que tout le monde a répondu, on passe à la suite. Chaque voix reçue vaut un point.',
  'grand-bluff':'Deux minutes pour raconter une anecdote, puis 45 secondes pour voter. Un point par personne piégée ou par bonne réponse. Si un vote manque, la manche est annulée.',
  'qui-de-nous':'Désigne une autre personne à chaque question. La personne qui reçoit le plus de voix en cinq manches gagne.',
  dilemme:'Choisis ton camp, puis devine celui de la majorité. Un bon pronostic rapporte un point.',
  'red-flag':'Cinq portraits à juger ensemble. Les votes sont secrets et le verdict est collectif.'
};

export function renderGame(v,add,button,send,renderNew,draft={}){
  const {round,phase}=v;
  if(phase==='lobby'){
    add('h2',v.names.length+' / 10 à table');
    add('p',v.names.join(' · '));
    if(v.myName)button('Modifier mon pseudo',()=>{
      const name=window.prompt('Ton pseudo · 30 caractères maximum',v.myName)?.trim().normalize('NFC');
      if(!name||name===v.myName)return;
      if(name.length>30||v.names.some(n=>n!==v.myName&&n.toLowerCase()===name.toLowerCase())){
        window.alert('Choisis un pseudo disponible de 30 caractères maximum.');
        return;
      }
      return send({type:'rename',name});
    },true);
    if(rules[v.kind])add('p',rules[v.kind]);
    add('p',v.remote?'Sur invitation, même à distance.':'Accès sur place uniquement.');
    if(Number.isInteger(v.readyCount)){
      add('p',v.names.length>=3&&v.readyCount===v.names.length?'Tout le monde est prêt !':
        'Prêts à jouer · '+v.readyCount+' / '+v.names.length);
      button(v.myReady?'Je ne suis plus prêt':'Je suis prêt',
        ()=>send({type:v.myReady?'unready':'ready',kind:v.kind}),true);
      if(v.host)add('small','Ces confirmations sont facultatives. Tu gardes la main sur le départ.');
    }
    if(v.locked)add('p','Inscriptions fermées. Seuls les joueurs déjà à table peuvent revenir.');
    const missing=3-v.names.length;
    if(missing>0){
      add('p',missing===1?'Il manque une personne pour jouer.':'Il manque deux personnes pour jouer.');
      if(v.locked)add('p',v.host?'Rouvre les inscriptions pour compléter la table.':'Demande à l’hôte de rouvrir les inscriptions.');
    }else if(v.names.length===10)add('p','Table complète.');
    if(v.host)button('Lancer la partie',()=>send({type:'start'})).disabled=missing>0;
    else if(missing<=0)add('p','L’hôte lance la partie dès que tout le monde est là.');
    if(v.host){
      const chooser=add('details','');
      add('summary','Changer de jeu',chooser);
      add('p','Même code, mêmes joueurs. La partie démarre quand tu la lances.',chooser);
      for(const [kind,label] of Object.entries(games)){
        if(kind!==v.kind)button(label,()=>send({type:'changeGame',kind}),true,chooser);
      }
      button(v.locked?'Rouvrir les inscriptions':'Verrouiller les inscriptions',
        ()=>send({type:v.locked?'unlock':'lock'}),true);
      button('Annuler la table',()=>{
        if(window.confirm('Fermer la table pour tout le groupe ? Le code et le QR ne fonctionneront plus.'))
          return send({type:'cancel'});
      },true);
    }else button('Quitter la table',()=>send({type:'leave'}),true);
    return;
  }
  if(v.kind==='a-cote'){
    if(phase==='choix'||phase==='vote'){
      add('h2',phase==='choix'?v.situation:'Vote pour ta phrase préférée');
      if(v.sent)add('p',phase==='choix'?'Carte jouée.':'Vote enregistré.');
      else if(phase==='choix'){
        add('p','Choisis une carte pour lire la phrase avant de la jouer.');
        const cards=v.hand.map((card,index)=>button(card,()=>select(index),true));
        const preview=add('p','');
        const submit=button('Jouer cette phrase',()=>{
          if(draft.round===round&&v.hand[draft.index])send({type:'choix',round,index:draft.index});
        });
        const exchange=v.canExchange?button('Échanger cette carte · 1 fois par partie',()=>{
          const index=draft.index;
          if(draft.round!==round||!v.hand[index])return;
          delete draft.index;
          delete draft.card;
          preview.hidden=submit.hidden=exchange.hidden=true;
          for(const card of cards)card.disabled=true;
          return send({type:'exchange',round,index});
        },true):null;
        if(exchange)exchange.hidden=true;
        preview.hidden=submit.hidden=true;
        function select(index){
          draft.round=round;
          draft.index=index;
          draft.card=v.hand[index];
          if(exchange)exchange.hidden=false;
          cards.forEach((card,i)=>card.setAttribute?.('aria-pressed',String(i===index)));
          preview.textContent=v.situation.replace('___',()=>v.hand[index]);
          preview.hidden=submit.hidden=false;
        }
        if(draft.round===round&&draft.card&&v.hand[draft.index]===draft.card)select(draft.index);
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
      add('h2',phase==='fin'?'Classement final':'Classement provisoire');
      const rows=v.names.map((name,i)=>({name,score:v.scores[i]})).sort((a,b)=>b.score-a.score);
      let rank=0;
      rows.forEach(({name,score},i)=>{
        if(i===0||rows[i-1].score!==score)rank=i+1;
        add('p',rank+'. '+name+' · '+score+' point'+(score>1?'s':''));
      });
    }
  }else if(v.kind==='grand-bluff'){
    const mine=v.seat===v.narrator;
    if(v.skipped){
      add('h2','Manche annulée · '+v.skipped);
      add('p','Aucun point attribué. Le secret est gardé.');
    }else if(phase==='story'){
      add('h2',mine?'À toi de raconter !':v.names[v.narrator]+' raconte');
      if(!mine)add('p','Une anecdote se prépare…');
      else{
        const ideas=v.inspirations??(v.inspiration?[v.inspiration]:[]);
        if(ideas.length){
          let index=0;
          const prompt=add('p','Besoin d’une idée ? '+ideas[0]);
          prompt.setAttribute?.('aria-live','polite');
          if(ideas.length>1){
            const another=button('Autre idée · 1 / '+ideas.length,()=>{
              index=(index+1)%ideas.length;
              prompt.textContent='Besoin d’une idée ? '+ideas[index];
              another.textContent='Autre idée · '+(index+1)+' / '+ideas.length;
            },true);
          }
        }
        const label=add('label','Ton anecdote · 280 caractères maximum');
        const field=add('textarea','',label);
        field.maxLength=280;
        field.required=true;
        field.placeholder='Raconte la scène sans révéler si elle est vraie…';
        const counter=add('small','0 / 280');
        field.oninput=()=>{counter.textContent=field.value.length+' / 280';};
        add('p','Envoie ton récit en indiquant sa nature en secret.');
        for(const trueStory of [true,false])button(trueStory?'Histoire vraie':'Bluff',()=>{
          field.value=field.value.trim();
          if(field.reportValidity())send({type:'story',round,story:field.value,trueStory});
        });
      }
    }else{
      add('h2','Le récit de '+v.names[v.narrator]);
      add('p',v.story);
      if(phase==='vote'){
        if(!mine&&!v.hasVoted)for(const guess of [true,false])
          button(guess?'Je le crois !':'C’est du bluff !',()=>send({type:'vote',round,guess}));
        if(mine)add('p','Garde le secret jusqu’au dernier vote.');
        if(v.hasVoted)add('p','Vote enregistré.');
        add('p',v.received+' / '+(v.names.length-1)+' votes reçus');
      }else{
        add('strong',v.trueStory?'C’était vrai !':'C’était du bluff !');
        add('p','Personnes piégées · '+v.fooled);
        if(v.seat>=0)add('p','Ton gain · +'+v.points);
      }
    }
    if(v.seat>=0){
      add('small','Ton score · '+v.score);
      if(phase==='fin'&&v.personalResult&&v.winners.length){
        const {rank,tied,correct,fooled}=v.personalResult;
        add('h3','Ta place · '+rank+' sur '+v.names.length+(tied?' · ex æquo':''));
        const possible=v.possibleGuesses??(v.names.length-1);
        if(possible)add('p','Bonnes réponses · '+correct+' / '+possible);
        add('p',v.narratorSkipped?'Ton tour de récit a été annulé.':'Personnes piégées par ton récit · '+fooled);
      }
    }
  }else return renderNew(v,add,button,send,draft);
  if(phase==='fin')add('h2',v.winners.length?'Victoire · '+v.winners.join(' et '):'Aucun point marqué');
  else if(v.canAdvance)button('Manche suivante',()=>send({type:'suite',round}));
  else if(phase==='reveal')add('p','La manche suivante démarrera automatiquement.');
  if(phase==='fin'&&v.kind==='grand-bluff'&&v.seat>=0&&v.revealedStories?.length){
    const recap=add('details','');
    add('summary','Revoir les récits dévoilés · '+v.revealedStories.length,recap);
    for(const entry of v.revealedStories){
      add('h3',entry.round+' · '+entry.name,recap);
      add('p',entry.story,recap);
      add('small',(entry.trueStory?'Histoire vraie':'Bluff')+' · Personnes piégées · '+entry.fooled,recap);
    }
  }
  if(phase==='fin'&&v.kind==='a-cote'&&v.myLines?.length){
    const mine=add('details','');
    add('summary','Mes répliques',mine);
    for(const entry of v.myLines){
      add('small','Manche '+entry.round+' · '+entry.points+' voix',mine);
      add('p',entry.line,mine);
    }
  }
  if(phase==='fin'&&v.bestLines?.length){
    const list=add('details','');
    add('summary',v.bestLines.length===1?'La réplique de la soirée':'Les répliques de la soirée · '+v.bestLines.length+' ex æquo',list);
    for(const entry of v.bestLines){
      add('small',entry.name+' · Manche '+entry.round+' · '+entry.points+' voix',list);
      add('p',entry.line,list);
    }
  }
}

export function roomKey(game){
  return Object.hasOwn(games,game)?'qp-ambiance-'+game:'qp-ambiance';
}

export function remainingTime(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000));
  const minutes=Math.floor(seconds/60);
  const rest=seconds%60;
  const label=minutes+' min '+String(rest).padStart(2,'0')+' s';
  return seconds===0?'Temps écoulé':seconds<=10?'⏳ '+rest+' s':label;
}

export function mount(getToken,renderNew,copyControl,nicknameControl){
  const area=document.querySelector('#play'),title=document.querySelector('#title');
  const notice=document.querySelector('#notice'),room=document.querySelector('#room');
  let requested=new URLSearchParams(location.search).get('game');
  let key=roomKey(requested);
  let code=sessionStorage.getItem(key),timer,busy=false,previous='',clock,deadline,offset=0;
  let invited=/^#[0-9]{6}$/.test(location.hash)?location.hash.slice(1):null;
  if(invited){
    code=null;
    history.replaceState(null,'',location.pathname+location.search);
  }
  let invitation=null,qr=null;
  let draft={};
  let visibilityEpoch=0,generation=0,ended=false,pending,suspended=false;
  function add(tag,text,parent=area){
    const el=document.createElement(tag);
    el.textContent=text;
    parent.append(el);
    return el;
  }
  function button(label,action,alt=false,parent=area){
    const b=add('button',label,parent);
    if(alt)b.className='alt';
    b.onclick=action;
    return b;
  }
  function clear(){
    qr=null;
    area.replaceChildren();
    room.textContent='';
    previous='';
    clock=null;
    clearTimeout(timer);
  }
  function leave(){
    invitation=null;
    draft={};
    generation++;
    if(sessionStorage.getItem(key)===code)sessionStorage.removeItem(key);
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
    nicknameControl?.(name,button,notice);
    const select=add('select','',add('label','Choisis un jeu'));
    for(const [kind,label] of Object.entries(games))select.add(new Option(label,kind));
    if(!invited){
      if(Object.hasOwn(games,requested))select.value=requested;
      const preview=add('details','');
      const summary=add('summary','',preview);
      add('small','3 à 10 joueurs · Un téléphone par personne · TV facultative',preview);
      const description=add('p','',preview);
      function describe(){
        const label=games[select.value];
        title.textContent=label;
        summary.textContent='Règles du jeu · '+label;
        description.textContent=rules[select.value];
      }
      select.onchange=describe;
      describe();
    }
    function submit(create){
      name.value=name.value.trim();
      if(!name.reportValidity())return;
      if(create)send({type:'create',kind:select.value,name:name.value});
      else if(pin.reportValidity())send({type:'join',name:name.value,code:pin.value});
    }
    if(invited){
      title.textContent='Invitation à une table';
      select.parentElement.hidden=true;
    }else button('Créer une table',()=>submit(true));
    const pin=add('input','',add('label','Code à 6 chiffres pour une table existante'));
    pin.inputMode='numeric';
    pin.maxLength=6;
    // Read the complete invitation before the six-character limit truncates it.
    pin.onpaste=event=>{
      if(!event.clipboardData)return;
      event.preventDefault();
      const raw=event.clipboardData.getData('text/plain').trim();
      const prefix=location.origin+'/ambiance.html#';
      const digits=raw.startsWith(prefix)?raw.slice(prefix.length):raw.replace(/^(\d{3})[\s-]+(\d{3})$/,'$1$2');
      const valid=/^[0-9]{6}$/.test(digits);
      pin.value=valid?digits:'';
      notice.textContent=valid?'':'Colle les six chiffres ou le lien d’invitation de cette table.';
    };
    pin.pattern='[0-9]{6}';
    pin.required=true;
    if(invited)pin.value=invited;
    button('Rejoindre',()=>submit(false),!invited);
    button('Reprendre ma partie',()=>{if(pin.reportValidity())send({type:'liveState',code:pin.value});},true);
    if(invited){
      button('Ignorer cette invitation',()=>{
        if(busy)return;
        invited=null;
        notice.textContent='';
        enter();
      },true);
    }
    // Only list this tab's saved games. Membership is checked on explicit resume.
    const seen=new Set([invited]);
    for(const [kind,label] of Object.entries(games)){
      const savedKey=roomKey(kind);
      const saved=sessionStorage.getItem(savedKey);
      if(!/^\d{6}$/.test(saved)||seen.has(saved))continue;
      seen.add(saved);
      button('Reprendre · '+label,()=>{
        if(busy||sessionStorage.getItem(savedKey)!==saved)return;
        key=savedKey;
        return send({type:'liveState',code:saved});
      },true);
    }
  }
  function showInvitation(){
    if(!qr)return;
    const {box,toggle}=qr;
    box.replaceChildren();
    toggle.textContent=invitation?'Masquer mon QR code':'Afficher mon QR code';
    if(!invitation)return;
    const img=add('img','',box);
    img.alt='Invitation à la table '+code;
    img.src=invitation.image;
    const link=add('input','',add('label','Lien de la table',box));
    link.readOnly=true;
    link.value=invitation.url;
    link.onclick=()=>link.select();
    copyControl?.(add,box,link);
    add('p','Partage ce lien uniquement avec tes invités.',box);
  }
  function countdown(){
    if(!clock)return;
    const label=remainingTime(deadline-Date.now()-offset);
    if(clock.textContent!==label)clock.textContent=label;
  }
  function render(v){
    const signature=JSON.stringify(v);
    if(signature===previous)return;
    clear();
    title.textContent=games[v.kind];
    room.textContent='TABLE '+code;
    const eligible=v.phase==='lobby'&&!v.locked&&v.canInvite&&v.host&&v.remote;
    if(!eligible)invitation=null;
    if(v.phase==='lobby')add('strong',code);
    else add('small','Manche '+v.round+' / '+(v.kind==='grand-bluff'?v.names.length:5));
    deadline=v.deadline??v.expiresAt;
    if(deadline!=null){
      if(v.phase==='lobby')add('small',v.locked?'Fermeture du salon dans':'Invitation valable encore');
      clock=add('time','');
      clock.setAttribute?.('role','timer');
      countdown();
    }
    if(eligible){
      const toggle=button('Afficher mon QR code',()=>{
        if(!invitation)return send({type:'invite'});
        invitation=null;
        showInvitation();
      },true);
      qr={toggle,box:add('div','')};
      showInvitation();
    }
    if(v.sent||!['choix','vote'].includes(v.phase)||v.kind==='a-cote'&&v.phase==='vote')draft={};
    renderGame(v,add,button,send,renderNew,draft);
    ended=v.phase==='fin';
    if(ended&&v.host){
      add('p','Pour rejouer, ouvre une nouvelle table et partage son nouveau code. L’ancien code permet de revoir les résultats pendant 24 h.');
      button('Nouvelle table pour la revanche',()=>send({type:'rematch'}));
    }
    if(ended)button('Retour aux jeux',leave,true);
    previous=signature;
  }
  async function send(command){
    if(suspended||document.hidden)return;
    if(busy){
      if(code&&busy==='liveState'&&command.type!=='liveState'&&!pending)pending=command;
      return;
    }
    busy=command.type;
    const current=generation,epoch=visibilityEpoch;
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
      if(command.type==='invite'){
        if(!qr||document.hidden||epoch!==visibilityEpoch)return;
        if(data.url!==location.origin+'/ambiance.html#'+code||
          typeof data.image!=='string'||!data.image.startsWith('data:image/svg+xml;base64,'))throw Error();
        invitation=data;
        showInvitation();
        return;
      }
      invited=null;
      offset=(Date.parse(response.headers.get('date'))||Date.now())-Date.now();
      code=data.code??command.code??code;
      const state=data.state??data;
      if(state.phase==='closed'||state.phase==='left'){
        leave();
        notice.textContent=state.phase==='closed'?'Table fermée par l’hôte.':'Tu as quitté la table.';
        return;
      }
      if(Object.hasOwn(games,state.kind)){
        requested=state.kind;
        const nextKey=roomKey(state.kind);
        if(nextKey!==key&&sessionStorage.getItem(key)===code)sessionStorage.removeItem(key);
        key=nextKey;
        if(new URLSearchParams(location.search).get('game')!==state.kind)
          history.replaceState(null,'','?game='+state.kind);
      }
      sessionStorage.setItem(key,code);
      if(suspended||document.hidden||epoch!==visibilityEpoch)return;
      notice.textContent='';
      render(data.state??data);
    }catch(error){
      if(current!==generation)return;
      const manual=poll&&[401,403].includes(error.status);
      delay=manual?0:error.status===429?60000:4000;
      notice.textContent=error.status===429?'Trop de tentatives. Patiente une minute.':
        error.status===403&&command.type==='join'?'Vérifie le code et ton accès. Si ton pseudo est déjà pris, essaie « Proposer un pseudo ».':
        error.status===403?'Action refusée. Vérifie le code, ton pseudo et ta connexion au bar.':'Connexion indisponible.';
      if(command.type==='rematch'){
        if(error.status!==429)notice.textContent='Revanche non confirmée. Réessaie pour retrouver la table si elle a déjà été créée.';
        return;
      }
      if(code){
        invitation=null;
        clear();
        if(manual)button('Réessayer',()=>send({type:'liveState'}));
        else add('p','Actualisation automatique en attente…');
        button('Retour aux jeux',leave,true);
      }
    }finally{
      busy=false;
      const next=pending;
      pending=null;
      // A response started before hiding can contain cards from an earlier turn.
      // Refresh only the view, never repeat a submitted action.
      if(epoch!==visibilityEpoch&&current===generation&&code&&delay===1500&&!suspended&&!document.hidden)
        return send({type:'liveState'});
      if(next&&current===generation&&delay===1500&&!ended&&!document.hidden)return send(next);
      if(code&&!ended&&!suspended&&!document.hidden&&delay&&current===generation)
        timer=setTimeout(()=>send({type:'liveState'}),delay);
    }
  }
  setInterval(countdown,250);
  function hideTable(){
    visibilityEpoch++;
    pending=null;
    invitation=null;
    draft={};
    if(code)clear();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)hideTable();
    else if(code)send({type:'liveState'});
  });
  // A browser can cache the document without first reporting visibilitychange.
  window.addEventListener('pagehide',()=>{
    suspended=true;
    hideTable();
  });
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    suspended=false;
    if(code&&!document.hidden)return send({type:'liveState'});
  });
  if(code)send({type:'liveState'});
  else enter();
}
