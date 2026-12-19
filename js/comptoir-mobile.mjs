// The host supplies a fresh token for the current authenticated player.
// Store only the room code in this tab, never a card, ballot or credential.
export function mount(getToken,copyControl,nicknameControl){
  const area=document.querySelector('#play'), notice=document.querySelector('#notice');
  const room=document.querySelector('#room');
  const key='qp-comptoir';
  let code=sessionStorage.getItem(key), view, busy=false, pending, timer, hideTimer, offset=0;
  let invited=/^#\d{6}$/.test(location.hash)?location.hash.slice(1):null;
  if(invited&&invited!==code)code=null;
  let invitation, visibilityEpoch=0, suspended=false;
  let seconds=30,tipsy=1;
  let deadline, clock, conceal=()=>{};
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
  function input(label){
    const field=add('input','',add('label',label));
    field.required=true;
    return field;
  }
  function home(){
    clearTimeout(timer);
    sessionStorage.removeItem(key);
    location.reload();
  }
  function dismissInvite(){
    if(invited&&location.hash)history.replaceState(null,'',location.pathname+location.search);
    invited=null;
  }
  function enter(){
    area.replaceChildren();
    add('h2',invited?'Invitation aux Infiltrés du Comptoir':'À partir de 4 joueurs');
    add('p','Donne un indice à voix haute, puis vote en secret pour démasquer les intrus.');
    const name=input('Ton pseudo');
    name.maxLength=30;
    nicknameControl?.(name,button,notice);
    function submit(type){
      name.value=name.value.trim();
      if(!name.reportValidity())return;
      if(type==='join'&&!pin.reportValidity())return;
      send({type,name:name.value,code:type==='join'?pin.value:undefined});
    }
    if(!invited)button('Créer une table',()=>submit('create'));
    const pin=input('Code de la table');
    pin.inputMode='numeric';
    pin.maxLength=6;
    // Read the complete invitation before the six-character limit truncates it.
    pin.onpaste=event=>{
      if(!event.clipboardData)return;
      event.preventDefault();
      const raw=event.clipboardData.getData('text/plain').trim();
      const prefix=location.origin+'/comptoir.html#';
      const digits=raw.startsWith(prefix)?raw.slice(prefix.length):raw.replace(/^(\d{3})[\s-]+(\d{3})$/,'$1$2');
      const valid=/^[0-9]{6}$/.test(digits);
      pin.value=valid?digits:'';
      notice.textContent=valid?'':'Colle les six chiffres ou le lien d’invitation de cette table.';
    };
    pin.pattern='[0-9]{6}';
    if(invited)pin.value=invited;
    button('Rejoindre',()=>submit('join'),!invited);
    button('Reprendre avec ce code',()=>{if(pin.reportValidity())send({type:'liveState',code:pin.value});},true);
    if(invited){
      const previous=sessionStorage.getItem(key);
      if(/^\d{6}$/.test(previous)&&previous!==invited){
        button('Reprendre ma table précédente',()=>{
          if(!busy)send({type:'liveState',code:previous});
        },true);
      }
      button('Ignorer cette invitation',()=>{
        if(busy)return;
        dismissInvite();
        notice.textContent='';
        enter();
      },true);
    }
  }
  function countdown(){
    if(clock)clock.textContent=Math.max(0,Math.ceil((deadline-Date.now()-offset)/1000))+' s';
  }
  function meter(label){
    const row=add('div',label);
    row.className='meter';
    if(deadline!=null){
      clock=add('time','',row);
      countdown();
    }
  }
  function card(v){
    const toggle=button('Voir ma carte',()=>{
      if(toggle.textContent!=='Voir ma carte')return conceal();
      toggle.textContent=v.word??'Inconnu du comptoir · improvise !';
      toggle.className='alt card open';
      hideTimer=setTimeout(conceal,4500);
    },true);
    toggle.className='alt card';
    conceal=()=>{
      clearTimeout(hideTimer);
      toggle.className='alt card';
      toggle.textContent='Voir ma carte';
    };
    toggle.onblur=conceal;
  }
  function render(v){
    conceal();
    conceal=()=>{};
    const priorInvite=invitation;
    invitation=null;
    area.replaceChildren();
    room.textContent='TABLE '+code;
    deadline=v.deadline??v.voteDeadline??v.resumeAt??v.expiresAt;
    clock=null;
    if(v.phase==='lobby'){
      add('h2',v.locked?'Inscriptions fermées':'Invite tes amis');
      add('strong',code);
      add('p',v.remote?'Sur invitation, même à distance.':'Accès sur place uniquement.');
      add('p',v.names.length+' à table · '+v.names.join(' · '));
      if(Number.isInteger(v.readyCount)){
        add('p',v.names.length>=4&&v.readyCount===v.names.length?'Tout le monde est prêt !':
          'Prêts à jouer · '+v.readyCount+' / '+v.names.length);
        button(v.myReady?'Je ne suis plus prêt':'Je suis prêt',
          ()=>send({type:v.myReady?'unready':'ready'}),true);
      }
      if(v.myName)button('Modifier mon pseudo',()=>{
        const name=window.prompt('Ton pseudo · 30 caractères maximum',v.myName)?.trim().normalize('NFC');
        if(!name||name===v.myName)return;
        if(name.length>30||v.names.some(n=>n!==v.myName&&n.toLowerCase()===name.toLowerCase())){
          window.alert('Choisis un pseudo disponible de 30 caractères maximum.');
          return;
        }
        return send({type:'rename',name});
      },true);
      if(v.locked)add('p','Seuls les joueurs déjà à table peuvent revenir.');
      if(v.host)button(v.locked?'Rouvrir les inscriptions':'Verrouiller les inscriptions',
        ()=>send({type:v.locked?'unlock':'lock'}),true);
      const missing=4-v.names.length;
      if(missing>0)add('p',missing===1?'Il manque une personne.':'Il manque '+missing+' personnes.').className='step';
      if(!v.locked&&v.canInvite&&v.host&&v.remote){
        // Keep the host's visible QR while players join or signal readiness.
        if(priorInvite?.roomCode===code&&priorInvite.querySelector('img')){
          invitation=priorInvite;
          area.append(invitation);
          area.append(invitation.show);
        }else{
          invitation=add('div','');
          invitation.roomCode=code;
          const show=button('Afficher mon QR code',()=>{
            if(invitation.querySelector('img')){
              invitation.replaceChildren();
              show.textContent='Afficher mon QR code';
            }else send({type:'invite'});
          },true);
          invitation.show=show;
        }
      }
      if(v.host){
        const select=add('select','',add('label','Durée par indice'));
        for(const n of [15,30,45,60,null])select.add(new Option(n?n+' secondes':'Temps libre',String(n),false,n===seconds));
        select.onchange=()=>{seconds=JSON.parse(select.value);};
        // One Unknown, and strictly more Pillars than tipsy players.
        const limit=Math.max(1,Math.floor((v.names.length-2)/2));
        tipsy=Math.min(tipsy,limit);
        const count=add('select','',add('label','Nombre de Clients bourrés'));
        for(let n=1;n<=limit;n++)count.add(new Option(String(n),String(n),false,n===tipsy));
        count.disabled=limit===1;
        count.onchange=()=>{tipsy=Number(count.value);};
        if(limit===1)add('p','À partir de 6 joueurs, tu peux choisir plusieurs Clients bourrés.');
        button('Lancer la partie',()=>send({type:'start',seconds,tipsy})).disabled=v.names.length<4;
        button('Annuler la table',()=>{
          if(window.confirm('Fermer la table pour tout le groupe ? Le code et le QR ne fonctionneront plus.'))
            send({type:'cancel'});
        },true);
      }else{
        add('p','En attente du lancement par l’hôte.');
        button('Quitter la table',()=>send({type:'leave'}),true);
      }
      meter(v.locked?'Fermeture du salon dans':'Invitation valable encore');
    }else if(v.phase==='finished'){
      add('h2',v.result.winner?'Victoire · '+v.result.winner:'Match nul');
      add('p','Fin de partie · Manche '+v.roundNumber).className='step';
      add('h3','Les cartes de la table');
      for(const p of v.result.reveal)add('p',p.name+' · '+p.role+' · '+(p.word??'Sans mot'));
      if(v.canRematch){
        add('p','Partage le nouveau code avec tes invités. Les résultats restent accessibles avec l’ancien code pendant 24 h.');
        button('Nouvelle table pour la revanche',()=>send({type:'rematch'}));
      }
      button('Retour à l’accueil',home);
    }else{
      const roundNumber=v.roundNumber;
      add('p','Manche '+roundNumber+(v.spectator?' · Spectateur':'')).className='step';
      if(v.spectator)add('p','Tu suis la partie sans voter. Garde le secret jusqu’à la fin.');

      if(v.phase==='indices'){
        const mine=v.speaker===v.seat;
        add('h2',mine?'À toi de parler !':v.names[v.speaker]+' donne un indice');
        meter('Indice '+(v.speaker+1)+' sur '+v.names.length+(deadline==null?' · Temps libre':''));
        if(!v.spectator){
          add('p',mine?'Donne un indice à voix haute sans prononcer le mot, puis valide.':
            v.speaker+1===v.seat?'Prépare ton indice, tu passes juste après.':'Écoute les indices et repère les intrus.');
          card(v);
        }
        if(mine)button('Indice donné',()=>send({type:'clue',turn:v.speaker,roundNumber}));
        add('p','Ordre de parole · '+v.names.join(' → '));
      }else if(v.phase==='vote'){
        add('h2',v.ballot===2?'Départage':'Vote secret');
        meter((v.hasVoted?'Vote enregistré · ':'')+v.received+' / '+v.names.length+' votes');
        if(v.ballot===2)add('p','Égalité au premier vote. Seuls les ex æquo peuvent être éliminés.');
        if(!v.spectator&&!v.hasVoted){
          card(v);
          add('p','Choisis une personne à éliminer. Ton choix est définitif.');
          for(const target of v.candidates)if(target!==v.seat)
            button(v.names[target],()=>send({type:'vote',ballot:v.ballot,target,roundNumber}));
        }
        if(v.hasVoted)add('p','Patiente jusqu’au dépouillement.');
      }else{
        add('h2',v.noQuorum?'Pas assez de votes':v.eliminated===null?'Égalité':v.names[v.eliminated]+' sort du jeu');
        if(v.role)add('p',v.role);
        v.totals.forEach((n,i)=>add('p',v.names[i]+' · '+n));
        if(v.eliminated===null)add('p','Personne ne sort. Une deuxième manche de suite sans élimination termine la partie sur un nul.');
        else if(v.eliminated===v.seat)add('p','Tu suivras la prochaine manche en spectateur.');
        meter('Prochaine manche dans');
      }
    }

  }
  // Never leave stale private actions available while access is uncertain.
  // Recovery only reads state, even if the previous write may have succeeded.
  function lock(manual=false){
    conceal();
    conceal=()=>{};
    view=null;
    pending=null;
    invitation=null;
    clock=null;
    room.textContent='';
    area.replaceChildren();
    if(manual)button('Réessayer',()=>send({type:'liveState'}));
    else add('p','Vérification de la connexion en cours…');
    button('Changer de table',home,true);
  }
  async function send(command){
    if(suspended||document.hidden)return;
    if(busy){
      if(busy==='liveState'&&command.type!=='liveState')pending=command;
      return;
    }
    const epoch=visibilityEpoch;
    busy=command.type;
    clearTimeout(timer);
    const poll=command.type==='liveState';
    let delay=1500,responseOK=false;
    try{
      const token=await getToken();
      if(!token)throw Error();
      const response=await fetch('/api/comptoir',{method:'POST',redirect:'error',cache:'no-store',
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({code,...command}),signal:AbortSignal.timeout(9000)});
      if(!response.ok){
        if(command.type==='rematch'&&view?.phase==='finished'){
          notice.textContent=response.status===429?'Patiente une minute avant de réessayer.':
            'Revanche indisponible. Vérifie ton accès ou attends 30 secondes entre deux créations de table.';
          return;
        }
        const denied=poll&&[401,403].includes(response.status);
        if(code)lock(denied);
        if(response.status===429)delay=60000;
        else if(code&&!denied)delay=4000;
        notice.textContent=delay===60000?'Trop de tentatives. Patiente une minute.':
          delay===4000?'Action non confirmée. Actualisation automatique de la table.':
          response.status===403&&command.type==='join'?'Vérifie le code et ton accès. Si ton pseudo est déjà pris, essaie « Proposer un pseudo ».':
          'Accès ou action refusée. Vérifie la table, ton pseudo et ta connexion au bar.';
        return;
      }
      const data=await response.json();
      responseOK=true;
      if(command.type==='invite'){
        if(!invitation||document.hidden||epoch!==visibilityEpoch)return;
        if(data.link!==location.origin+'/comptoir.html#'+code||
          typeof data.image!=='string'||!data.image.startsWith('data:image/svg+xml;base64,')){
          notice.textContent='Invitation invalide. Demande un nouveau QR code.';
          return;
        }
        const img=add('img','',invitation);
        img.alt='Invitation à la table '+code;
        img.src=data.image;
        const link=add('input','',add('label','Lien de la table',invitation));
        link.readOnly=true;
        link.value=data.link;
        link.onclick=()=>link.select();
        copyControl?.(add,invitation,link);
        add('p','Partage ce lien uniquement avec tes invités.',invitation);
        invitation.show.textContent='Masquer mon QR code';
        notice.textContent='';
        return;
      }
      dismissInvite();
      if(data.phase==='closed'||data.phase==='left'){
        lock();
        code=invited=null;
        sessionStorage.removeItem(key);
        enter();
        notice.textContent=data.phase==='left'?'Tu as quitté la table.':'Table fermée par l’hôte.';
        return;
      }
      offset=(Date.parse(response.headers.get('date'))||Date.now())-Date.now();
      code=data.code??command.code??code;
      sessionStorage.setItem(key,code);
      if(suspended||document.hidden||epoch!==visibilityEpoch)return;
      notice.textContent='';
      const next=data.state??data;
      if(JSON.stringify(next)!==JSON.stringify(view)){
        render(next);
        view=next;
      }
    }catch{
      if(command.type==='rematch'&&view?.phase==='finished'){
        notice.textContent='Connexion interrompue. Réessaie pour retrouver la même revanche.';
        return;
      }
      if(code)lock();
      delay=4000;
      notice.textContent='Connexion interrompue. '+(code?'Nouvel essai automatique.':'Vérifie ta connexion.');
    }finally{
      busy=false;
      // A late response may belong to a turn that ended while the page was hidden.
      if(epoch!==visibilityEpoch&&code&&!suspended&&!document.hidden&&delay===1500&&responseOK)
        return send({type:'liveState'});
      if(pending){
        const next=pending;
        pending=null;
        if(view&&delay===1500&&!document.hidden)return send(next);
      }
      if(!suspended&&!document.hidden&&code&&view?.phase!=='finished'&&(view||delay!==1500))
        timer=setTimeout(()=>send({type:'liveState'}),delay);
    }
  }
  setInterval(countdown,250);
  function hidePrivate(){
    visibilityEpoch++;
    pending=null;
    clearTimeout(timer);
    if(code)lock();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)hidePrivate();
    else if(code)send({type:'liveState'});
  });
  window.addEventListener('pagehide',()=>{
    suspended=true;
    hidePrivate();
  });
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    suspended=false;
    if(code&&!document.hidden)send({type:'liveState'});
  });
  if(code)send({type:'liveState'});
  else enter();
}
