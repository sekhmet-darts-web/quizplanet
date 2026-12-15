import {randomInt} from 'node:crypto';

// Chaque paire complète « Tu préfères… ». L’ordre des réponses est aléatoire.
export const dilemmes=Object.freeze([
  ['Laisser ta table choisir ton pseudo pour la soirée','Laisser le DJ choisir ta photo de profil pour une semaine'],
  ['Gagner le tournoi de fléchettes devant une salle vide','Rater la cible sous une ovation debout'],
  ['Passer la soirée à la table qui boite','Avoir la chaise qui grince à chaque fou rire'],
  ['Expliquer ta coupe de cheveux de sixième sur scène','Relire ton premier blog au micro du bar'],
  ['Devoir mimer ta commande au comptoir','Devoir dessiner le chemin du retour à tes amis'],
  ['Partager un parapluie à six en sortant du bar','Rentrer au sec avec le parasol de la terrasse'],
  ['Commander en chantant','Payer en dansant'],
  ['Avoir une moustache de mousse permanente','Sentir la cacahuète dès que tu mens'],
  ['Entendre ton ex commenter ta partie de billard','Voir ta mère arbitrer tous tes rendez-vous'],
  ['Avoir un tabouret qui applaudit quand tu te lèves','Avoir un verre qui soupire quand tu le reposes'],
  ['Trouver une olive dans chaque café','Trouver un morceau de sucre dans chaque pizza'],
  ['Faire le karaoké avec trois secondes de retard','Faire le blind test avec un voisin qui chante faux'],
  ['Rentrer en pédalo par la Charente','Traverser Rochefort en char à voile'],
  ['Jouer au baby-foot avec des moufles','Jouer aux cartes avec des palmes aux mains'],
  ['Devoir conclure chaque phrase par « chef »','Devoir commencer chaque phrase par un roulement de tambour'],
  ['Avoir un DJ qui lit tes anciens SMS','Avoir un serveur qui raconte tes rêves de la nuit'],
  ['Vivre avec la sonnerie du collège à chaque notification','Entendre le bruit du modem à chaque ouverture de porte'],
  ['Devoir rembobiner ton téléphone chaque soir','Souffler dans ta carte bancaire avant chaque paiement'],
  ['Porter une banane fluo à chaque mariage','Porter un nœud papillon pour sortir les poubelles'],
  ['Ne pouvoir écouter que des génériques de dessins animés','Ne pouvoir chanter que des jingles publicitaires'],
  ['Passer une soirée coincé dans un photomaton','Participer à un séminaire dans un château gonflable'],
  ['Avoir un glaçon qui ne fond jamais','Avoir une paille qui change le goût de chaque gorgée'],
  ['Devoir expliquer les règles du hors-jeu à une mouette','Apprendre la belote à un chat'],
  ['Partager tes frites avec une pie voleuse','Confier ta planche apéro à un labrador'],
  ['Être suivi par une fanfare au marché','Être annoncé au micro en entrant à la boulangerie'],
  ['Éplucher les oignons du bar avec des lunettes de piscine','Servir les tartines en monocycle'],
  ['Voir ton addition imprimée sur un rouleau de papier peint','Recevoir ta monnaie uniquement en pièces de deux centimes'],
  ['Faire la queue aux toilettes avec un accordéoniste','Attendre ton taxi avec un mime qui imite le compteur'],
  ['Parler avec la voix du GPS','Rire avec le bruit de la machine à glaçons'],
  ['Faire un discours à chaque tournée','Faire une révérence à chaque passage du serveur']
].map(pair=>Object.freeze(pair)));

function draw(){
  const pool=dilemmes.slice();
  return Array.from({length:5},()=>{
    const [pair]=pool.splice(randomInt(pool.length),1);
    return randomInt(2)?pair.slice().reverse():pair.slice();
  });
}

// The authenticated room supplies uid. Never publish individual choices,
// predictions or per-round score changes. true predicts option at index 1.
export function dilemme(players,{clock=Date.now}={}){
  if(!Array.isArray(players)||players.length<3||players.length>10)
    throw Error('Table invalide');
  const ids=[],names=[];
  for(const p of players){
    if(typeof p?.uid!=='string'||!p.uid.trim()||typeof p.name!=='string'||
      !p.name.trim()||p.name.trim().length>30)throw Error('Joueur invalide');
    ids.push(p.uid);
    names.push(p.name.trim().normalize('NFC'));
  }
  if(new Set(ids).size!==ids.length||new Set(names.map(n=>n.toLowerCase())).size!==names.length)
    throw Error('Doublon');
  function time(){
    const now=clock();
    if(!Number.isSafeInteger(now))throw Error('Horloge invalide');
    return now;
  }
  const questions=draw(), scores=ids.map(()=>0), votes=new Map();
  let round=1, phase='vote', deadline=time()+30000, result=null;
  function seat(uid){
    const i=ids.indexOf(uid);
    if(i<0)throw Error('Joueur inconnu');
    return i;
  }
  function finish(now){
    if(votes.size<3)result={skipped:true};
    else{
      const totals=[0,0];
      for(const {index} of votes.values())totals[index]++;
      const majority=totals[0]===totals[1]?null:Number(totals[1]>totals[0]);
      result={totals,majority};
      for(const [i,{guess}] of votes)
        if(Number(guess)===majority)scores[i]++;
    }
    votes.clear();
    phase=round===5?'fin':'verdict';
    deadline=phase==='fin'?null:now+8000;
  }
  function advance(now){
    round++;
    phase='vote';
    result=null;
    deadline=now+30000;
  }
  function expire(now){
    if(deadline===null||now<deadline)return;
    if(phase==='vote')finish(now);
    else advance(now);
  }
  function tick(){expire(time());}
  function display(){
    const v={round,phase,deadline,names:names.slice(),options:questions[round-1].slice()};
    if(result)v.result=structuredClone(result);
    else v.received=votes.size;
    if(phase==='fin'){
      const best=Math.max(...scores);
      v.winners=best?names.filter((_,i)=>scores[i]===best):[];
    }
    return v;
  }
  function phone(uid){
    const i=seat(uid);
    return {...display(),score:scores[i],sent:votes.has(i),canAdvance:i===0&&phase==='verdict'};
  }
  function act(uid,request){
    const i=seat(uid),now=time();
    expire(now);
    if(request?.round!==round)throw Error('Manche expirée');
    const {type,index,guess}=request;
    if(type==='vote'&&phase==='vote'){
      if(votes.has(i)||![0,1].includes(index)||typeof guess!=='boolean')throw Error('Vote refusé');
      votes.set(i,{index,guess});
      if(votes.size===ids.length)finish(now);
    }else if(type==='suite'&&phase==='verdict'&&i===0)advance(now);
    else throw Error('Commande refusée');
    return phone(uid);
  }
  return {act,phone,display,tick};
}
