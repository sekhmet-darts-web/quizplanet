import {db,auth} from "./firebase-config.js";
import {loginPlayer,isAdmin} from "./auth.js";
import {ref,get,onValue,runTransaction,set,update,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
const role=document.body.dataset.role,$=id=>document.getElementById(id),entry=$("entry"),game=$("game"),notice=$("notice");
const bank=[["Quelle est la capitale du Portugal ?",["Porto","Lisbonne","Madrid","Faro"],1],["Combien de côtés possède un hexagone ?",["5","6","7","8"],1],["Quel est le plus grand océan ?",["Atlantique","Indien","Pacifique","Arctique"],2],["Qui a peint La Joconde ?",["Monet","Picasso","Van Gogh","Léonard de Vinci"],3],["Quel élément a pour symbole Fe ?",["Fer","Fluor","Francium","Phosphore"],0],["Dans quel pays se trouve Kyoto ?",["Chine","Japon","Corée du Sud","Vietnam"],1],["Combien de points vaut le centre rouge d'une cible de fléchettes standard ?",["25","40","50","60"],2],["Quelle planète est surnommée la planète rouge ?",["Vénus","Mars","Jupiter","Mercure"],1],["Quel animal est le plus grand mammifère vivant ?",["Éléphant","Orque","Baleine bleue","Girafe"],2],["Quel est le résultat de 12 × 8 ?",["84","88","96","108"],2]];
bank.push(...[["Quelle est la capitale de la Belgique ?",["Bruges","Bruxelles","Liège","Anvers"],1],["Combien de joueurs composent une équipe de football sur le terrain ?",["9","10","11","12"],2],["Quel pays a pour capitale Oslo ?",["Suède","Finlande","Norvège","Danemark"],2],["Qui a écrit Les Misérables ?",["Victor Hugo","Émile Zola","Molière","Jules Verne"],0],["Quel instrument possède généralement 88 touches ?",["Guitare","Piano","Violon","Trompette"],1],["Quel gaz est majoritaire dans l’air ?",["Oxygène","Azote","Hydrogène","Hélium"],1],["Combien de minutes dure une heure et demie ?",["60","75","90","120"],2],["Quel pays est associé au flamenco ?",["Italie","Espagne","Portugal","Grèce"],1],["Quel est le satellite naturel de la Terre ?",["Mars","Titan","La Lune","Europe"],2],["Quelle ville accueille la tour Eiffel ?",["Lyon","Paris","Lille","Nantes"],1]]);
const categories={"Géographie":[["Quelle est la capitale du Canada ?",["Toronto","Ottawa","Montréal","Vancouver"],1],["Quel fleuve traverse Londres ?",["Seine","Tamise","Rhin","Danube"],1],["Sur quel continent se trouve le Kenya ?",["Asie","Afrique","Europe","Océanie"],1],["Quelle est la capitale de la Grèce ?",["Athènes","Rome","Sofia","Lisbonne"],0],["Dans quel pays se trouve le Machu Picchu ?",["Chili","Pérou","Mexique","Brésil"],1]],"Sciences":[["Combien de pattes possède une araignée ?",["6","8","10","12"],1],["Quel organe pompe le sang ?",["Foie","Poumon","Cœur","Rein"],2],["Quel est le symbole chimique de l'or ?",["Ag","Au","Fe","O"],1],["Quelle planète est la plus proche du Soleil ?",["Mars","Vénus","Mercure","Terre"],2],["Quel gaz les plantes absorbent-elles pour la photosynthèse ?",["Hélium","Dioxyde de carbone","Hydrogène","Argon"],1]],"Sport":[["Au rugby à XV, combien de points rapporte un essai non transformé ?",["3","4","5","7"],2],["Quel sport pratique-t-on à Wimbledon ?",["Golf","Tennis","Rugby","Cyclisme"],1],["Quel est le score maximal avec trois fléchettes ?",["150","170","180","200"],2],["Combien de joueurs par équipe sont sur le terrain au basketball ?",["4","5","6","7"],1],["Quelle couleur porte le leader du Tour de France ?",["Verte","Jaune","Rouge","Bleue"],1]],"Culture":[["Qui a écrit Le Petit Prince ?",["Saint-Exupéry","Camus","Hugo","Balzac"],0],["Quel groupe chantait Bohemian Rhapsody ?",["Queen","ABBA","U2","The Beatles"],0],["Quel instrument possède six cordes dans sa version classique ?",["Piano","Guitare","Flûte","Trompette"],1],["Quel peintre a réalisé Guernica ?",["Monet","Picasso","Dali","Renoir"],1],["Dans quelle saga apparaît Dark Vador ?",["Harry Potter","Star Wars","Matrix","Le Seigneur des anneaux"],1]]};categories.Sport.push(...[["Combien de sets faut-il gagner pour remporter un match de volleyball en salle au meilleur des cinq sets ?",["2","3","4","5"],1],["Quelle distance mesure un marathon ?",["40 km","41 km","42,195 km","45 km"],2],["Dans quel sport utilise-t-on un volant ?",["Squash","Badminton","Tennis","Padel"],1],["Combien de trous comporte un parcours de golf standard ?",["9","12","18","24"],2],["Quel pays a remporté la Coupe du monde masculine de football en 1998 ?",["Brésil","France","Italie","Allemagne"],1],["Combien de points vaut un lancer franc au basketball ?",["1","2","3","4"],0],["Dans quel sport dispute-t-on la Coupe Davis ?",["Rugby","Tennis","Golf","Handball"],1],["Combien de joueurs par équipe sont sur le terrain au handball en salle ?",["5","6","7","8"],2],["Quel sport pratique-t-on sur un tatami lors d'un ippon ?",["Judo","Boxe anglaise","Escrime","Lutte gréco-romaine"],0],["Combien de minutes dure un match de football standard hors arrêts de jeu ?",["60","80","90","100"],2],["Quel pays a accueilli les Jeux olympiques d'été de 2004 ?",["Italie","Grèce","Chine","Australie"],1],["Combien de points vaut le double 20 aux fléchettes ?",["20","40","50","60"],1],["Dans quel sport utilise-t-on un palet sur la glace ?",["Curling","Hockey sur glace","Patinage artistique","Bobsleigh"],1],["Quelle nage ouvre un relais quatre nages en natation ?",["Brasse","Papillon","Dos","Nage libre"],2],["Combien de joueurs par équipe débutent un match de rugby à XV ?",["11","13","15","16"],2]]);const categoryIndices={};for(const [name,questions] of Object.entries(categories)){categoryIndices[name]=questions.map((q)=>{bank.push(q);return bank.length-1;});}
const root="establishments/sekhmet-rochefort", settingsRef=ref(db,root+"/settings");
let user,settings,room,code,unsub,clock,offset=0,busy=false;
const now=()=>Date.now()+offset;
const msg=t=>notice.textContent=t;
function node(tag,text,parent){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;}
function button(text,parent,fn){const b=node("button",text,parent);b.className="primary-button";b.onclick=async()=>{if(busy){msg("Action en cours, réessayez dans un instant.");return;}busy=true;b.disabled=true;try{await fn();}catch(e){msg(e.message);}finally{busy=false;b.disabled=false;}};return b;}
function input(parent,placeholder,max){const n=document.createElement("input");n.placeholder=placeholder;n.setAttribute("aria-label",placeholder);n.maxLength=max;parent.append(n);return n;}
const roomRef=()=>ref(db,root+"/rooms/"+code);
function allowed(){return settings&&settings.mode!=="closed"&&settings.games?.quiz===true;}
function canHost(){return allowed()&&isAdmin(user);}
function host(){return room&&room.host===user.uid;}
function ranking(){const scores=Object.entries(room.players||{}).map(([uid,p])=>({name:p.name,score:Object.entries(room.results||{}).reduce((sum,[i,r])=>sum+(room.answers?.[i]?.[uid]?.choice===r.correct?100:0),0)}));return scores.sort((a,b)=>b.score-a.score);}
function render(){
 game.replaceChildren();if(!room)return;
 node("h2","Partie "+code,game); if(!allowed())node("p","Quiz désactivé par l’établissement.",game);
 const players=Object.values(room.players||{});
 if(room.phase==="lobby"){
 node("p",room.automatic?"Mode automatique — garder cet écran animateur ouvert":"Mode manuel",game);node("p",(room.order?.length||10)+" questions · "+(room.seconds||20)+" secondes par question",game);node("p",players.length+" joueur(s) connecté(s)",game);if(role==="host"||role==="tv"){const join=new URL("play.html",location.href);join.searchParams.set("code",code);const qr=node("img","",game);qr.alt="QR code pour rejoindre la partie";qr.width=180;qr.height=180;qr.src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data="+encodeURIComponent(join.href);qr.style.cssText="display:block;margin:16px auto;background:white;padding:8px;border-radius:8px";qr.onerror=()=>qr.remove();}players.forEach(p=>node("p",p.name,game));
 if(role==="host"||role==="tv"){const link=new URL("play.html",location.href);link.searchParams.set("code",code);const joinLink=node("a",link.href,game);joinLink.href=link.href;button("Copier le lien",game,()=>navigator.clipboard.writeText(link.href));if(role==="host"){const tv=new URL("tv.html",location.href);tv.searchParams.set("code",code);const a=node("a","Ouvrir l’écran TV",game);a.href=tv.href;a.target="_blank";a.rel="noopener";}}
 if(host()&&role!=="tv")button("Démarrer",game,()=>advance("lobby"));
 }else if(room.phase==="question"){
 node("p","Question "+(room.index+1)+" / "+(room.order?.length||10),game);node("h2",room.question.text,game);const timer=node("p",Math.max(0,Math.ceil((room.deadline-now())/1000))+" s",game);timer.id="timer";
 room.question.options.forEach((v,i)=>{if(role==="player"&&room.players?.[user.uid]&&!room.answers?.[room.index]?.[user.uid]&&now()<room.deadline)button(v,game,()=>answer(i));else node("p",v,game);});
 if(room.answers?.[room.index]?.[user.uid])node("p","Réponse enregistrée",game);
 if(host()&&role!=="tv")button("Afficher la correction",game,()=>advance("question"));
 }else if(room.phase==="result"||room.phase==="finished"){
 if(room.phase==="result"&&room.automatic){const t=node("p","",game);t.id="resultTimer";}if(room.phase==="result"){node("p","Question "+(room.index+1)+" / "+(room.order?.length||10),game);node("h2","Bonne réponse : "+room.question.options[room.results[room.index].correct],game);}
 if(role==="player"&&room.players?.[user.uid]){
 const indices=room.phase==="finished"?Object.keys(room.results||{}).map(Number).sort((a,b)=>a-b):[room.index];
 const recap=node("section","",game);node("h2",room.phase==="finished"?"Votre récapitulatif":"Votre réponse",recap);
 let good=0,bad=0,missing=0;
 for(const i of indices){const result=room.results?.[i];if(!result)continue;const q=question(i,room);const choice=room.answers?.[i]?.[user.uid]?.choice;const correct=choice===result.correct;if(choice==null)missing++;else if(correct)good++;else bad++;
 const item=node("section","",recap);item.style.cssText="padding:12px;margin:12px 0;border:1px solid #555;border-radius:10px";
 node("h3",(i+1)+". "+q.text,item);node("p","Votre réponse : "+(choice==null?"Sans réponse":q.options[choice]),item);node("p","Bonne réponse : "+q.options[result.correct],item);const verdict=node("p",correct?"✓ Bonne réponse · +100 pts":choice==null?"Sans réponse · 0 pt":"✗ Mauvaise réponse · 0 pt",item);verdict.style.color=correct?"#86efac":choice==null?"#facc15":"#fca5a5";
 }
 if(room.phase==="finished")node("p",good+" bonnes · "+bad+" mauvaises · "+missing+" sans réponse · "+good*100+" points",recap);
 }
 node("h2",room.phase==="finished"?"Classement final":"Classement",game);ranking().forEach((p,i)=>node("p",(i+1)+". "+p.name+" — "+p.score+" pts",game));
 if(host()&&role!=="tv"&&room.phase==="result"&&!room.automatic)button(room.index+1>=(room.order?.length||10)?"Classement final":"Question suivante",game,()=>advance("result"));
 }
 if(role==="player"&&room.phase==="finished")button("Rejoindre une autre partie",game,()=>{unsub?.();room=null;code=null;game.replaceChildren();entry.hidden=false;history.replaceState(null,"",location.pathname);setup();});if(host()&&role!=="tv"&&room.phase!=="finished")button("Terminer la partie",game,()=>advance("stop"));
}
function watch(c){code=c;unsub?.();unsub=onValue(roomRef(),s=>{room=s.val();if(!room){msg("Partie introuvable.");game.replaceChildren();return;}msg("Partie connectée");if(role==="player"&&room.players?.[user.uid]){const u=new URL(location.href);u.searchParams.set("code",code);history.replaceState(null,"",u);entry.hidden=true;}render();},e=>msg(e.message));}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
async function create(name,options={}){
 if(!canHost())throw Error("Création non autorisée par les paramètres.");
 if(!name.trim())throw Error("Pseudo obligatoire.");
 for(let i=0;i<5;i++){code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
 const order=shuffle([...(categoryIndices[options.category]||bank.map((_,i)=>i))]).slice(0,options.count||10);const result=await runTransaction(roomRef(),old=>old?undefined:{host:user.uid,phase:"lobby",index:0,order,seconds:Number(options.seconds)||20,automatic:options.automatic===true,correctionSeconds:Number(options.correctionSeconds)||8,createdAt:now(),players:role==="player"?{[user.uid]:{name:name.trim()}}:{}});
 if(result.committed){watch(code);return;}}
 throw Error("Impossible de créer un code.");
}
async function join(c,name){if(!/^\d{6}$/.test(c))throw Error("Code à 6 chiffres requis.");if(!name.trim())throw Error("Pseudo obligatoire.");if(!allowed())throw Error("Quiz indisponible.");
 const r=ref(db,root+"/rooms/"+c);const snap=await get(r);if(!snap.exists())throw Error("Salle introuvable.");if(snap.val().players?.[user.uid]){watch(c);return;}if(snap.val().phase!=="lobby")throw Error("Salle fermée.");
 await set(ref(db,root+"/rooms/"+c+"/players/"+user.uid),{name:name.trim()});watch(c);}
async function answer(choice){if(!allowed()||room.phase!=="question"||now()>=room.deadline)throw Error("Réponses fermées.");if(room.answers?.[room.index]?.[user.uid])throw Error("Réponse déjà envoyée.");await set(ref(db,root+"/rooms/"+code+"/answers/"+room.index+"/"+user.uid),{choice,at:serverTimestamp()});msg("Réponse enregistrée");}
function question(i,r){const q=bank[r.order?.[i]??i];return {text:q[0],options:q[1]};}
async function advance(expected){
 const target=roomRef();const r=(await get(target)).val();
 if(!r||r.host!==user.uid)throw Error("Hôte requis.");
 if(r.phase==="finished")return;
 if(expected==="stop"){await update(target,{phase:"finished"});return;}
 if(!canHost()||r.phase!==expected)throw Error("Action indisponible.");
 const seconds=Number(r.seconds)||20;
 if(expected==="lobby"){
 if(Object.keys(r.players||{}).length<(settings.minimumPlayers||2))throw Error("Nombre de joueurs insuffisant.");
 await update(target,{phase:"question",index:0,question:question(0,r),startedAt:serverTimestamp(),deadline:now()+seconds*1000});return;
 }
 if(expected==="question"){
 if(now()<r.deadline)return;
 await update(target,{phase:"result",resultDeadline:now()+(r.correctionSeconds||8)*1000,["results/"+r.index]:{correct:bank[r.order?.[r.index]??r.index][2]}});return;
 }
 if(r.automatic&&now()<r.resultDeadline)return;
 if(r.index+1>=(r.order?.length||10)||(settings.maximumDuration>0&&now()-r.startedAt>=settings.maximumDuration*60000)){await update(target,{phase:"finished"});return;}
 await update(target,{phase:"question",index:r.index+1,question:question(r.index+1,r),deadline:now()+seconds*1000});
}
function setup(){entry.replaceChildren();const c=input(entry,"Code à 6 chiffres",6);c.inputMode="numeric";c.value=new URLSearchParams(location.search).get("code")||"";
 if(role==="tv"){button("Afficher la partie",entry,()=>{if(!/^\d{6}$/.test(c.value))throw Error("Code invalide");watch(c.value);});if(/^\d{6}$/.test(c.value))watch(c.value);return;}
 const name=role==="player"?input(entry,"Votre pseudo",30):null;
 if(role==="player"){button("Rejoindre",entry,()=>join(c.value,name.value));if(/^\d{6}$/.test(c.value)){const resume=c.value;get(ref(db,root+"/rooms/"+resume+"/players/"+user.uid)).then(s=>{if(s.exists()&&!code)watch(resume);}).catch(()=>{});}}
 if(role==="host")button("Afficher une partie existante",entry,()=>{if(!/^\d{6}$/.test(c.value))throw Error("Code invalide");watch(c.value);});
 if(role==="host"){function choice(label,values){const l=node("label",label,entry);const select=document.createElement("select");l.append(select);values.forEach(v=>{const o=node("option",String(v),select);o.value=v;});return select;}const category=choice("Catégorie ",["Toutes",...Object.keys(categories)]);const count=choice("Nombre de questions ",[10,5,15,20,30,40]);category.onchange=()=>{for(const o of count.options)o.disabled=category.value!=="Toutes"&&Number(o.value)>categoryIndices[category.value].length;if(count.selectedOptions[0].disabled)count.value="5";};const seconds=choice("Temps de réponse (secondes) ",[20,10,15,30,45,60]);const mode=choice("Déroulement ",["Manuel","Automatique"]);const correction=choice("Durée correction et classement (secondes) ",[8,5,10,15,20]);button("Créer une partie",entry,()=>create("Administrateur",{category:category.value,count:Number(count.value),seconds:Number(seconds.value),automatic:mode.value==="Automatique",correctionSeconds:Number(correction.value)}));}
}
async function init(){await auth.authStateReady();user=auth.currentUser||await loginPlayer();if(role==="host"&&!isAdmin(user))throw Error("Connectez-vous d’abord dans Administration.");
 try{onValue(ref(db,".info/serverTimeOffset"),s=>offset=s.val()||0);}catch(e){console.warn("Horloge serveur indisponible",e); }
 onValue(settingsRef,s=>{settings=s.val();msg(allowed()?"Quiz disponible":"Quiz désactivé");if(room)render();},e=>msg("Paramètres : "+e.message));setup();
 clock=setInterval(()=>{const rt=$("resultTimer");if(rt&&room?.phase==="result"&&room.automatic){const left=Math.max(0,Math.ceil((room.resultDeadline-now())/1000));rt.textContent="Suite dans "+left+" s";if(left===0&&host()&&role==="host"&&!busy){busy=true;advance("result").catch(e=>msg(e.message)).finally(()=>busy=false);}}const t=$("timer");if(t&&room){const left=Math.max(0,Math.ceil((room.deadline-now())/1000));t.textContent=left+" s";if(left===0)game.querySelectorAll("button").forEach(b=>{if(role==="player")b.disabled=true;});if(left===0&&host()&&role!=="tv"&&!busy){busy=true;advance("question").catch(e=>msg(e.message)).finally(()=>busy=false);}}},1000);
}
init().catch(e=>msg("Initialisation V0.2.12 : "+e.message));