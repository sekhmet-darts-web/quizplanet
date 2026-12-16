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

export async function menu(){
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
      try{await sdk.signOut(auth);resetRooms();update();}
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
