// The host supplies a fresh token for the current authenticated player.
// Store only the room code in this tab, never a card, ballot or credential.
export function mount(getToken){
  const area=document.querySelector('#play'), notice=document.querySelector('#notice');
  const room=document.querySelector('#room');
  const key='qp-comptoir';
  let code=sessionStorage.getItem(key), view, busy=false, pending, timer, hideTimer, offset=0;
  const invited=/^#\d{6}$/.test(location.hash)?location.hash.slice(1):null;
  if(invited&&invited!==code)code=null;
  let invitation;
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
  function enter(){
    area.replaceChildren();
    add('h2','À partir de 4 joueurs');
    add('p','Donne un indice à voix haute, puis vote en secret pour démasquer les intrus.');
    const name=input('Ton pseudo');
    name.maxLength=30;
    function submit(type){
      name.value=name.value.trim();
      if(!name.reportValidity())return;
      if(type==='join'&&!pin.reportValidity())return;
      send({type,name:name.value,code:type==='join'?pin.value:undefined});
    }
    button('Créer une table',()=>submit('create'));
    const pin=input('Code de la table');
    pin.inputMode='numeric';
    pin.maxLength=6;
    pin.pattern='[0-9]{6}';
    if(invited)pin.value=invited;
    button('Rejoindre',()=>submit('join'),true);
    button('Reprendre avec ce code',()=>{if(pin.reportValidity())send({type:'liveState',code:pin.value});},true);
  }
  function countdown(){
    if(clock)clock.textContent=Math.max(0,Math.ceil((deadline-Date.now()-offset)/1000))+' s';
  }
  function card(v){
    const toggle=button('Voir ma carte',()=>{
      if(toggle.textContent!=='Voir ma carte')return conceal();
      toggle.textContent=v.word??'Inconnu du comptoir · improvise !';
      hideTimer=setTimeout(conceal,4500);
    },true);
    conceal=()=>{clearTimeout(hideTimer);toggle.textContent='Voir ma carte';};
  }
  function render(v){
    conceal();
    invitation=null;
    area.replaceChildren();
    room.textContent='TABLE '+code;
    deadline=v.deadline??v.voteDeadline??v.resumeAt??v.expiresAt;
    clock=null;
    if(v.phase==='lobby'){
      add('h2','Invite tes amis');
      add('strong',code);
      add('p',v.remote?'Sur invitation, même à distance.':'Accès sur place uniquement.');
      add('p',v.names.length+' à table · '+v.names.join(' · '));
      if(v.canInvite&&v.host&&v.remote){
        invitation=add('div','');
        const show=button('Afficher mon QR code',()=>{
          if(invitation.querySelector('img')){
            invitation.replaceChildren();
            show.textContent='Afficher mon QR code';
          }else send({type:'invite'});
        },true);
        invitation.show=show;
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
      }else add('p','En attente du lancement par l’hôte.');
      add('p','Invitation valable encore');
    }else if(v.phase==='finished'){
      add('h2',v.result.winner?'Victoire · '+v.result.winner:'Match nul');
      for(const p of v.result.reveal)add('p',p.name+' · '+p.role+' · '+(p.word??'Sans mot'));
      button('Retour à l’accueil',home);
    }else{
      const roundNumber=v.roundNumber;
      add('p','Manche '+roundNumber+(v.spectator?' · Spectateur':''));
      if(v.phase==='indices'){
        const mine=v.speaker===v.seat;
        add('h2',mine?'À toi de parler !':v.names[v.speaker]+' donne un indice');
        if(!v.spectator)card(v);
        if(mine)button('Indice donné',()=>send({type:'clue',turn:v.speaker,roundNumber}));
        add('p',v.names.join(' · '));
      }else if(v.phase==='vote'){
        add('h2',v.ballot===2?'Départage':'Vote secret');
        if(!v.spectator&&!v.hasVoted){
          card(v);
          add('p','Choisis une personne à éliminer. Ton choix est définitif.');
          for(const target of v.candidates)if(target!==v.seat)
            button(v.names[target],()=>send({type:'vote',ballot:v.ballot,target,roundNumber}));
        }
        add('p',(v.hasVoted?'Vote enregistré · ':'')+v.received+' / '+v.names.length+' votes');
      }else{
        add('h2',v.noQuorum?'Pas assez de votes':v.eliminated===null?'Égalité':v.names[v.eliminated]+' sort du jeu');
        if(v.role)add('p',v.role);
        v.totals.forEach((n,i)=>add('p',v.names[i]+' · '+n));
        add('p','Prochaine manche dans');
      }
    }
    if(deadline!=null){clock=add('time','');countdown();}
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
    if(busy){
      if(busy==='liveState'&&command.type!=='liveState')pending=command;
      return;
    }
    busy=command.type;
    clearTimeout(timer);
    const poll=command.type==='liveState';
    let delay=1500;
    try{
      const token=await getToken();
      if(!token)throw Error();
      const response=await fetch('/api/comptoir',{method:'POST',redirect:'error',cache:'no-store',
        headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
        body:JSON.stringify({code,...command}),signal:AbortSignal.timeout(9000)});
      if(!response.ok){
        const denied=poll&&[401,403].includes(response.status);
        if(code)lock(denied);
        if(response.status===429)delay=60000;
        else if(code&&!denied)delay=4000;
        notice.textContent=delay===60000?'Trop de tentatives. Patiente une minute.':
          delay===4000?'Action non confirmée. Actualisation automatique de la table.':
          'Accès ou action refusée. Vérifie la table, ton pseudo et ta connexion au bar.';
        return;
      }
      const data=await response.json();
      if(command.type==='invite'){
        if(!invitation||document.hidden)return;
        const img=add('img','',invitation);
        img.alt='Invitation à la table '+code;
        img.src=data.image;
        add('p',data.link,invitation);
        invitation.show.textContent='Masquer mon QR code';
        notice.textContent='';
        return;
      }
      if(invited&&location.hash)history.replaceState(null,'',location.pathname+location.search);
      offset=(Date.parse(response.headers.get('date'))||Date.now())-Date.now();
      code=data.code??command.code??code;
      sessionStorage.setItem(key,code);
      notice.textContent='';
      const next=data.state??data;
      if(JSON.stringify(next)!==JSON.stringify(view)){
        render(next);
        view=next;
      }
    }catch{
      if(code)lock();
      delay=4000;
      notice.textContent='Connexion interrompue. '+(code?'Nouvel essai automatique.':'Vérifie ta connexion.');
    }finally{
      busy=false;
      if(pending){
        const next=pending;
        pending=null;
        if(view&&delay===1500&&!document.hidden)return send(next);
      }
      if(!document.hidden&&code&&view?.phase!=='finished'&&(view||delay!==1500))
        timer=setTimeout(()=>send({type:'liveState'}),delay);
    }
  }
  setInterval(countdown,250);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      conceal();
      clearTimeout(timer);
      if(invitation){
        invitation.replaceChildren();
        invitation.show.textContent='Afficher mon QR code';
      }
    }
    else if(code)send({type:'liveState'});
  });
  window.addEventListener('pagehide',()=>conceal());
  if(code)send({type:'liveState'});
  else enter();
}
