// The server alone determines ownership, membership and venue access.
export function bindPlayer(auth,user){
  if(!user?.uid)throw Error('Connexion requise');
  return async()=>{
    if(auth.currentUser?.uid!==user.uid)throw Error('Session terminée');
    const token=await user.getIdToken();
    if(auth.currentUser?.uid!==user.uid)throw Error('Session modifiée');
    return token;
  };
}

async function connect(){
  if(location.protocol!=='https:')throw Error('HTTPS requis');
  const res=await fetch('/api/client-config',{redirect:'error',cache:'no-store'});
  if(!res.ok)throw Error('Configuration indisponible');
  const config=await res.json();
  if(config.projectId!=='quizplanet-6cc60')throw Error('Projet incorrect');
  const [{initializeApp},sdk]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')
  ]);
  const auth=sdk.initializeAuth(initializeApp(config,'bar'),{persistence:sdk.browserSessionPersistence});
  await auth.authStateReady();
  return {auth,sdk};
}

function resetRooms(){
  for(const key of Object.keys(sessionStorage)){
    if(key==='qp-comptoir'||key==='qp-ambiance'||key.startsWith('qp-ambiance-'))sessionStorage.removeItem(key);
  }
}

export async function play(start){
  try{
    if(typeof window.comptoirToken==='function')return start(window.comptoirToken);
    const {auth,sdk}=await connect();
    if(!auth.currentUser){
      resetRooms();
      await sdk.signInAnonymously(auth);
    }
    start(bindPlayer(auth,auth.currentUser));
  }catch{
    document.querySelector('#notice').textContent='Connexion indisponible. Reviens au menu du bar pour réessayer.';
  }
}

// No room lookup from the menu. A saved code is neither a membership
// guarantee nor an invitation, and never belongs in the link itself.
export function recentTables(root,read){
  const panel=root.querySelector('#recent');
  const links=panel.querySelector('.links');
  panel.hidden=true;
  links.replaceChildren();
  if(!read)return;
  try{
    for(const card of root.querySelectorAll('.game[data-game]')){
      const kind=card.dataset.game;
      const key=kind==='comptoir'?'qp-comptoir':'qp-ambiance-'+kind;
      if(!/^[0-9]{6}$/.test(read(key)))continue;
      const link=root.createElement('a');
      link.href=card.querySelector('.about a').getAttribute('href');
      link.textContent=card.querySelector('summary b').textContent;
      links.append(link);
    }
    panel.hidden=!links.childElementCount;
  }catch{
    // Storage may be disabled. Keep the ordinary menu usable.
    links.replaceChildren();
  }
}

// A suggestion opens the description only. No account, room or usage event.
export function suggestGame(root,random=Math.random){
  const panel=root.querySelector('#suggest');
  const size=panel.querySelector('select');
  const draw=panel.querySelector('button');
  const message=panel.querySelector('[role=status]');
  const cards=[...root.querySelectorAll('.game[data-game]')];
  const count=panel.querySelector('input[type=number]');
  let remaining=[],last,plan='';
  function groupPlan(){
    if(size.value!=='large'||!count?.value)return '';
    if(!/^[1-9]\d$/.test(count.value)||Number(count.value)<11)return null;
    const total=Number(count.value),tables=Math.ceil(total/10);
    const base=Math.floor(total/tables),extra=total%tables;
    const sizes=Array.from({length:tables},(_,i)=>base+(i<extra?1:0));
    return tables+' tables de '+sizes.join(' + ')+' joueurs. Une personne par table crée la partie et partage son propre code.';
  }
  function eligible(){
    if(plan===null)return [];
    if(plan)return cards.filter(card=>card.dataset.game!=='comptoir');
    return cards.filter(card=>size.value==='regular'||
      (card.dataset.game==='comptoir'?size.value==='large':size.value==='three'));
  }
  function reset(){
    plan=groupPlan();
    remaining=eligible();
    last=null;
    draw.disabled=!remaining.length;
    draw.textContent='Proposer un jeu';
    message.textContent=plan===null?'Saisis un nombre entier de 11 à 99 ou laisse le champ vide pour une seule table.':plan?plan:size.value==='small'?'Il faut au moins trois joueurs pour ces jeux.':
      size.value==='large'?'Une seule grande table au Comptoir ou plusieurs petits groupes.':'';
  }
  size.onchange=()=>{
    if(count){
      count.parentElement.hidden=size.value!=='large';
      count.value='';
    }
    reset();
  };
  if(count)count.oninput=reset;
  draw.onclick=()=>{
    if(!remaining.length)remaining=eligible();
    if(!remaining.length)return;
    const pool=remaining.length>1?remaining.filter(card=>card!==last):remaining;
    last=pool[Math.floor(random()*pool.length)];
    remaining=remaining.filter(card=>card!==last);
    for(const card of cards)card.open=card===last;
    message.textContent=(plan?plan+' ':'')+'Suggestion · '+last.querySelector('summary b').textContent;
    draw.textContent=size.value==='large'&&!plan?'Voir la fiche':'Autre idée';
    last.querySelector('summary').focus();
    last.scrollIntoView?.({block:'nearest'});
  };
  size.onchange();
  panel.hidden=false;
}

// Invitations use two independent code spaces. Never probe both services.
export function joinTable(panel,origin,navigate,env=globalThis){
  if(!panel)return ()=>{};
  const field=panel.querySelector('input'),game=panel.querySelector('select');
  const status=panel.querySelector('[role=status]');
  const numeric=()=>/^\d{3}[\s-]*\d{3}$/.test(field.value.trim());
  function invitePath(raw){
    for(const path of ['/ambiance.html#','/comptoir.html#']){
      const prefix=origin+path;
      if(raw.startsWith(prefix)&&/^\d{6}$/.test(raw.slice(prefix.length)))
        return path+raw.slice(prefix.length);
    }
  }
  let revision=0;
  const image=panel.querySelector('input[type=file]');
  if(image&&env.BarcodeDetector&&env.createImageBitmap){
    try{
      const detector=new env.BarcodeDetector({formats:['qr_code']});
      image.parentElement.hidden=false;
      image.onchange=async()=>{
        const file=image.files?.[0];
        image.value='';
        if(!file)return;
        field.value='';
        field.oninput();
        const ticket=revision;
        if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8*1024*1024){
          status.textContent='Choisis une image PNG, JPEG ou WebP de 8 Mo maximum.';
          return;
        }
        status.textContent='Lecture du QR en cours…';
        let bitmap;
        try{
          bitmap=await env.createImageBitmap(file);
          if(ticket!==revision)return;
          const codes=await detector.detect(bitmap);
          if(ticket!==revision||!panel.open)return;
          if(codes.length!==1||!invitePath(codes[0].rawValue)){
            status.textContent='Choisis une capture avec un seul QR d’invitation de ce site.';
            return;
          }
          field.value=codes[0].rawValue;
          field.oninput();
          status.textContent='QR reconnu. Appuie sur « Ouvrir l’invitation » pour continuer.';
        }catch{
          if(ticket===revision)status.textContent='Lecture impossible. Saisis le code ou colle le lien.';
        }finally{bitmap?.close();}
      };
    }catch{image.parentElement.hidden=true;}
  }
  field.oninput=()=>{
    revision++;
    game.parentElement.hidden=!numeric();
    if(game.parentElement.hidden)game.value='';
    status.textContent='';
  };
  function reset(){
    field.value='';
    field.oninput();
    panel.open=false;
  }
  function open(){
    const raw=field.value.trim();
    let target;
    if(numeric()){
      if(!['ambiance','comptoir'].includes(game.value)){
        game.parentElement.hidden=false;
        status.textContent='Choisis le jeu indiqué par ton groupe.';
        return;
      }
      target='/'+game.value+'.html#'+raw.replace(/[\s-]/g,'');
    }else{
      target=invitePath(raw);
    }
    if(!target){
      status.textContent='Vérifie les six chiffres ou colle le lien complet de ce site.';
      return;
    }
    reset();
    navigate(target);
  }
  panel.querySelector('button').onclick=open;
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();open();}};
  panel.ontoggle=()=>{if(!panel.open)reset();};
  reset();
  panel.hidden=false;
  return reset;
}

export async function menu(){
  const resetInvite=joinTable(document.querySelector('#join-table'),location.origin,path=>location.assign(path));
  window.addEventListener('pagehide',resetInvite);
  suggestGame(document);
  const status=document.querySelector('#status'),form=document.querySelector('form');
  const exit=document.querySelector('#exit');
  try{
    const {auth,sdk}=await connect();
    const update=()=>{
      const user=auth.currentUser;
      status.textContent=!user?'Choisis un jeu pour entrer comme invité.':
        user.isAnonymous?'Session invité sur ce téléphone.':'Compte connecté. Les droits sont vérifiés à la création de la table.';
      recentTables(document,user?key=>sessionStorage.getItem(key):null);
      exit.hidden=!user;
      form.parentElement.hidden=!!user&&!user.isAnonymous;
    };
    update();
    window.addEventListener('pagehide',()=>recentTables(document,null));
    window.addEventListener('pageshow',event=>{if(event.persisted)update();});
    exit.onclick=async()=>{
      try{await sdk.signOut(auth);resetInvite();resetRooms();update();}
      catch{status.textContent='Déconnexion impossible. Réessaie.';}
    };
    form.onsubmit=async e=>{
      e.preventDefault();
      const {email,password,submitButton}=form.elements;
      submitButton.disabled=true;
      try{
        await sdk.signInWithEmailAndPassword(auth,email.value.trim(),password.value);
        resetRooms();
        form.reset();
        update();
      }catch{status.textContent='Connexion refusée. Vérifie tes identifiants et ta connexion.';}
      finally{password.value='';submitButton.disabled=false;}
    };
  }catch{status.textContent='Connexion au bar indisponible. Recharge la page depuis le lien du bar.';}
}

// Called only inside the private QR panel, after an explicit invitation request.
export function copyControl(add,box,field,env=globalThis){
  const copy=add('button','Copier le lien',box);
  copy.type='button';
  copy.className='alt';
  const status=add('small','',box);
  status.setAttribute('role','status');
  // The host chooses the recipient in the system sheet. Never share the host page.
  if(typeof env.navigator?.share==='function'){
    const share=add('button','Partager l’invitation',box);
    share.type='button';
    share.onclick=async()=>{
      if(!share.isConnected||env.document.hidden||share.disabled)return;
      share.disabled=true;
      status.textContent='';
      try{
        await env.navigator.share({url:field.value});
      }catch(error){
        if(error?.name!=='AbortError'&&share.isConnected&&!env.document.hidden)
          status.textContent='Partage indisponible. Utilise « Copier le lien ».';
      }finally{share.disabled=false;}
    };
  }
  const match=/\/(ambiance|comptoir)\.html#(\d{6})$/.exec(field.value);
  if(match){
    const digits=add('button','Copier les 6 chiffres',box);
    digits.type='button';
    digits.className='alt';
    digits.onclick=async()=>{
      if(!digits.isConnected||env.document.hidden||digits.disabled||copy.disabled)return;
      digits.disabled=copy.disabled=true;
      status.textContent='';
      try{
        await env.navigator.clipboard.writeText(match[2]);
        if(digits.isConnected&&!env.document.hidden)
          status.textContent='Code copié. Précise le jeu à tes invités.';
      }catch{
        if(digits.isConnected&&!env.document.hidden){
          field.focus();
          field.setSelectionRange(field.value.length-6,field.value.length);
          status.textContent='Copie les six chiffres sélectionnés avec le menu du téléphone.';
        }
      }finally{digits.disabled=copy.disabled=false;}
    };
  }
  copy.onclick=async()=>{
    if(!copy.isConnected||env.document.hidden||copy.disabled)return;
    copy.disabled=true;
    status.textContent='';
    try{
      await env.navigator.clipboard.writeText(field.value);
      status.textContent='Lien copié. Envoie-le uniquement à tes invités.';
    }catch{
      if(copy.isConnected&&!env.document.hidden){
        field.focus();
        field.select();
        status.textContent='Copie le lien sélectionné avec le menu de ton téléphone.';
      }
    }finally{copy.disabled=false;}
  };
}

// Cosmetic, local suggestions only. The server still checks uniqueness.
export function nicknameControl(field,button,notice,random=Math.random){
  const nouns=['Pharaon','Scarabée','Sphinx','Cobra','Faucon','Crocodile','Chat','Chacal','Ibis','Dromadaire'];
  const styles=['Disco','du Nil','du comptoir','en tongs','Karaoké','en terrasse','du dimanche','sans filtre','à paillettes','en cavale'];
  let last=-1;
  button('Proposer un pseudo',()=>{
    const size=nouns.length*styles.length;
    let index=Math.floor(random()*(size-(last<0?0:1)));
    if(last>=0&&index>=last)index++;
    last=index;
    field.value=nouns[Math.floor(index/styles.length)]+' '+styles[index%styles.length];
    notice.textContent='Tu peux modifier ce pseudo avant de jouer.';
  },true);
}
