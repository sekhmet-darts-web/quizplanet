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

export async function menu(){
  const status=document.querySelector('#status'),form=document.querySelector('form');
  const exit=document.querySelector('#exit');
  try{
    const {auth,sdk}=await connect();
    const update=()=>{
      const user=auth.currentUser;
      status.textContent=!user?'Choisis un jeu pour entrer comme invité.':
        user.isAnonymous?'Session invité sur ce téléphone.':'Compte connecté. Les droits sont vérifiés à la création de la table.';
      exit.hidden=!user;
      form.parentElement.hidden=!!user&&!user.isAnonymous;
    };
    update();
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
