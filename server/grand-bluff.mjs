import {randomInt} from 'node:crypto';

// Optional starting points for the narrator, never part of the submitted story.
export const inspirations=Object.freeze([
  'Un faux prénom qui t’est resté toute la soirée.',
  'La pire chanson à dédier à quelqu’un au karaoké.',
  'Une rencontre improbable dans la file des toilettes.',
  'Ce que tu as dû faire pour récupérer ton manteau.',
  'Un pari remporté sans comprendre les règles.',
  'La fois où tu as salué la mauvaise table.',
  'Un message vocal envoyé au pire destinataire.',
  'Ton excuse pour être en retard à ton propre anniversaire.',
  'Une victoire au blind test grâce à un bruit bizarre.',
  'Ce que tu as retrouvé le lendemain dans ta poche.',
  'Une demande en mariage qui ne te concernait pas.',
  'Le trajet le plus compliqué pour rentrer à deux rues de là.',
  'La fois où on t’a pris pour le patron.',
  'Une photo de vacances qui a refait surface au mauvais moment.',
  'Le jour où ton surnom est passé au micro.',

  'Le jour où ton covoiturage a fini en tournée de chorale.',
  'Une recette improvisée pour sauver un apéro sans courses.',
  'La fois où tu as dû mimer ta commande à l’étranger.',
  'Ton plus gros mensonge pour échapper à la danse des canards.',
  'Une coupe de cheveux décidée à pile ou face.',
  'Le cadeau que tu as offert à la personne qui te l’avait donné.',
  'Un fou rire que tu as tenté de faire passer pour une toux.',
  'Le jour où tu as signé ton premier et dernier autographe.',
  'Une panne de courant qui a arrangé tes affaires.',
  'Ton meilleur bluff au poker avec tes cartes à l’envers.',
  'Un animal qui a choisi le menu à ta place.',
  'La fois où tu as pris la parole au mauvais enterrement de vie de garçon.',
  'Une annonce de vente entre particuliers qui a fini en amitié.',
  'La pire chose que tu aies tenté de réparer avec du scotch.',
  'Un appel en visio qui aurait mérité un pantalon.',

  'Ce que tu as enregistré par erreur sur la cassette du mariage de tes parents.',
  'La promesse que tu as faite en échange de la dernière pièce pour le baby-foot.',
  'Un mot dans ton carnet de liaison que toute la famille connaît encore par cœur.',
  'La fois où les deux équipes t’ont applaudi aux fléchettes.',
  'Un secret de famille découvert en rembobinant le répondeur.',
  'Ce que tu as troqué dans la cour de récré contre une carte introuvable.',
  'Le jour où tu as dû finir un concert à la place du batteur.',
  'Une idée de génie griffonnée sur un sous-bock que tu as vraiment réalisée.',
  'La fois où tu as reconnu ton prof de maths sous un déguisement.',
  'Un trajet en train passé à garder le drôle de bagage de ton voisin.',
  'Le slow que tu as dû danser avec une béquille.',
  'Une conversation qui a commencé parce que vous aviez le même tatouage.',
  'La fois où tu as lancé une ola dans une salle presque vide.',
  'Ce qui a valu à ta table une tournée de jus de tomate.',
  'Le jour où ton petit frère a effacé six mois de partie sur ta console.',
  'Un objet de camping que tu as dû rendre au commissariat.',
  'La fois où ta sonnerie de portable a déclenché une chorégraphie.',
  'Une légende de quartier dont tu es à l’origine.',
  'Le plat que tu as commandé pendant des années sans savoir ce qu’il contenait.',
  'Le dimanche où tu as vu ton vélo à vendre à la brocante.',

  'Le soir où tu as payé l’addition avec une tirelire pleine de centimes.',
  'Le morceau que tu as passé onze fois de suite au juke-box sans le vouloir.',
  'Une phrase de ton père qui a fini sur le panneau des suggestions du bar.',
  'Le jour où tu as gagné un concours de grimaces sans t’être inscrit.',
  'Ton premier rendez-vous raconté en direct à la radio locale.',
  'La raison pour laquelle tu as demandé un reçu pour une seule cacahuète.',
  'Une partie de cache-cache qui s’est terminée après la fermeture du magasin.',
  'Le jour où un perroquet a trahi ta présence.',
  'La soirée où tu as tenu le score au billard avec des frites.',
  'Le détour que tu as fait pour éviter de croiser ton moniteur d’auto-école.',
  'La fois où tu as dû convaincre le vigile que c’était bien toi sur la pochette du CD.',
  'Le code secret de ton club de vacances que tu utilises encore.',
  'Le mot d’amour que tu as découvert dans un livre de bibliothèque.',
  'La fois où tu as donné un cours de sport en attendant le vrai prof.',
  'Une nuit sur un matelas gonflable qui a soudé tout le quartier.',
  'Le jour où une fête surprise a eu lieu chez toi avec une semaine d’avance.',
  'La fois où tu as servi de traducteur entre deux personnes qui parlaient français.',
  'Le lot du loto que tu n’as jamais réussi à faire entrer dans ta voiture.',
  'Ce que tu as promis au marchand de glaces pour qu’il renomme un parfum.',
  'Le malentendu qui t’a valu une place sur un char de carnaval.',

  'Pourquoi le serveur t’a apporté ta boisson dans un arrosoir.',
  'La fois où tu as dû tenir un parasol pendant toute une cérémonie.',
  'Le jour où ton poisson rouge a eu droit à une minute de silence au stade.',
  'Un concours de chaises musicales arbitré au ralenti sur ton téléphone.',
  'Le message que tu as dû épeler au boulanger pour le faire écrire sur un gâteau.',
  'La soirée où tu as découvert que tes chaussures clignotaient encore.',
  'Ton grand moment de solitude en sortant de la cabine du photomaton.',
  'Le jour où tu as fait livrer une pizza dans un embouteillage.',
  'La vraie histoire du bouchon de champagne coincé dans le plafond.',
  'Comment ta grand-mère a récupéré les commandes de la soirée mousse.',
  'La fois où tu as retrouvé ton doudou dans la vitrine d’un musée.',
  'La consigne que tu as mal comprise pendant une séance de yoga sur la plage.',
  'Ce que ton équipe a fabriqué avec les pailles en attendant les résultats du quiz.',
  'Le soir où tu as dû départager deux sosies de ton oncle.',
  'Pourquoi tu as fini le réveillon avec un numéro de vestiaire tatoué au feutre.',

  'La photo de classe qui a servi de pièce à conviction pendant un apéro.',
  'Ce que tu as dû offrir pour que le DJ coupe ta chanson au bout de dix secondes.',
  'Le jour où ton vieux pseudo MSN est apparu sur un badge professionnel.',
  'Pourquoi le patron a encadré ton premier chèque au lieu de l’encaisser.',
  'La dédicace du speaker quand tu as fini bon dernier du tournoi de pétanque.',
  'Comment tu as fini par faire la vaisselle à une soirée où tu ne connaissais personne.',
  'Le soir où ton téléphone à clapet a sauvé le concert.',
  'Le souvenir que tu as rapporté de ta première boum dans une boîte à chaussures.',
  'La fois où le chien du voisin de terrasse est reparti avec ta tong.',
  'Pourquoi il y a une règle à ton nom sur le flipper du café.',

  'Le soir où toute la terrasse a suivi ton match sur le reflet de la vitrine.',
  'La raison pour laquelle tu as réservé une table pour toi et six nains de jardin.',
  'Comment tu as démasqué le tricheur de la belote grâce à une olive.',
  'Ce que tu as répondu quand ta mère a appelé sur le téléphone fixe du bar.',
  'La première fois que tu as dû goûter un cocktail les yeux bandés et le nez pincé.',

  'Le jour où tu as dû faire garder ton Tamagotchi par le patron du bar.',
  'La cassette que tu as rendue au vidéo-club avec quinze ans de retard.',
  'Comment une poignée de francs a relancé la borne d’arcade du camping.',
  'La surprise au développement des photos de ton appareil jetable.',
  'Pourquoi le dernier SMS de ton forfait est parti chez le charcutier.',
  'Le cadeau de la fête des mères que tu as fini par gagner à la pince.',
  'Le jour où la sangle de ton sac banane a bloqué le tourniquet de la piscine.',
  'Ce que tu as utilisé pour remplacer la boule noire du billard.',
  'Pourquoi tu as fini le tournoi de fléchettes avec une seule chaussette.',
  'Comment ta table a adopté un tabouret et lui a donné un prénom.',
  'Le jour où ton petit cousin a vendu les places de ta terrasse aux enchères.',
  'La fois où tu as reconnu ton voisin à sa façon de décapsuler une bouteille.',
  'Pourquoi une fanfare a escorté ton départ du café jusqu’à l’arrêt de bus.',
  'Comment ton équipe a réussi à perdre un concours de silence en trois secondes.',
  'La dispute que tu as réglée en ressortant un vieux catalogue de jouets.',

  'Le soir où tu as demandé un verre d’eau et reçu les clés du bar.',
  'La seule chose que tu as réussi à vendre pendant ton premier vide-grenier.',
  'Ce que tu avais écrit sur ton plâtre avant de savoir que ton chef allait le signer.',
  'Comment tu as fini par tenir la perche du micro au mariage de deux inconnus.',
  'La fois où tu as applaudi le serveur qui venait de casser ton téléphone.',
  'Le soir où ta playlist de course à pied a remplacé la musique du spectacle de danse.',
  'Le soir où tu as demandé un taxi et où ton ex a baissé la vitre.',
  'La fois où tu as dû montrer ton permis de conduire pour récupérer une raclette.',
  'Le mot de passe du Wi-Fi que tu as eu honte de prononcer devant tes parents.',
  'Comment le ventilateur de la scène a révélé que tu portais une perruque.',
  'La fois où tu as voulu aider un magicien et rendu la soirée beaucoup plus longue.',
  'Pourquoi la vidéo de ton déménagement a fini au ralenti sur la télé du bar.',
  'Pourquoi tu as fini le repas de famille à la table des enfants à trente ans passés.',
  'Le jour où ton réveil a sonné au fond de la valise de quelqu’un d’autre.',
  'La fois où tu as dû expliquer à un enfant pourquoi le Père Noël pointait au chômage.',

  'Le soir où tu as fait croire à tout le bar que tu savais lire sur les lèvres.',
  'Ce que ton grand-père a commandé en scannant son premier QR code.',
  'Pourquoi le livreur de fleurs a dû faire trois fois le tour du comptoir.',
  'La fois où ton voisin de palier a reconnu son canapé dans ton clip de rap.',
  'Comment une tache de café sur ton CV t’a décroché un entretien.',
  'Le dimanche où ton club de randonnée a parcouru douze mètres.',
  'Ce que tu as annoncé au micro du supermarché pour retrouver tes parents à 35 ans.',
  'La fois où le correcteur de ton téléphone a rebaptisé toute ton équipe.',
  'Pourquoi le serveur t’a demandé de dédicacer la dernière rondelle de saucisson.',
  'Le jour où tu as gagné une course de canards en plastique sans acheter de canard.',

  'Pourquoi le bar a gardé une louche derrière le comptoir depuis ton passage.',
  'Le jour où les pompiers ont dû libérer ton pouce d’une boule de bowling.',
  'Comment tu as fini par assurer la météo du camping en peignoir.',
  'Le soir où tu as gagné le respect des habitués avec une simple feuille de salade.',
  'La fois où tu as confondu le livre d’or du restaurant avec un cahier de doléances.',
  'Ce que le patron a trouvé en démontant la cible de fléchettes après ton départ.',
  'Le jour où tu as dû rapporter un rond-point en carton à la mairie.',
  'La fois où ton baladeur a capté la conversation des voisins au lieu de la radio.',
  'Pourquoi tu as demandé un deuxième casque pour ton tout premier cours de tricot.',
  'Comment une erreur de pointure a transformé ta soirée patinoire en sortie cinéma.',

  'La fois où tu as payé ta tournée grâce aux bons points de ton ancienne institutrice.',
  'Ce que tu avais caché dans le compartiment à piles de ton premier poste radio.',
  'Le jour où tu as dû présenter des excuses publiques à la mascotte de la fête foraine.',
  'Pourquoi le serveur t’a confié un niveau à bulle en posant ton demi.',
  'Le numéro de danse que tu as appris en attendant la fin du téléchargement.',
  'Comment tu as fini par commenter une partie de baby-foot pour la table du fond.',
  'Le soir où tu as découvert qui glissait des mots doux dans ta trousse au collège.',
  'Pourquoi tu as demandé à voir la vidéo de surveillance après avoir réussi ton créneau.',
  'La fois où tu as tenté de faire passer ton vieux cartable pour un sac de DJ.',
  'Comment tu as fait tenir toute une équipe de rugby sous un seul store de terrasse.',
  'Le jour où ton plus beau dessin de maternelle a servi de modèle à un tatoueur.',
  'Pourquoi la moitié du bar s’est mise à débattre de la couleur de ton premier survêt.'
]);

// Server-only state. The room supplies the roster, narrator and verified UID.
// Render names and anecdote as text. Never send the state object to a client.
export function startBluff(players, narrator=0) {
  if (!Array.isArray(players) || players.length<3 ||
      !Number.isInteger(narrator) || narrator<0 || narrator>=players.length)
    throw Error('Table invalide');
  const seats=Array.from(players,p=>{
    if (typeof p?.uid!=='string' || !p.uid.trim() ||
        typeof p.name!=='string' || !p.name.trim() || p.name.trim().length>30)
      throw Error('Joueur invalide');
    return {uid:p.uid,name:p.name.trim()};
  });
  if (new Set(seats.map(p=>p.uid)).size!==seats.length ||
      new Set(seats.map(p=>p.name.toLowerCase())).size!==seats.length)
    throw Error('Doublon');
  return {phase:'story',seats,narrator};
}

function seatOf(state,uid){
  const seat=state.seats.findIndex(p=>p.uid===uid);
  if(seat===-1)throw Error('Joueur inconnu');
  return seat;
}

export function tellStory(state,uid,story,trueStory){
  if(seatOf(state,uid)!==state.narrator || state.phase!=='story')
    throw Error('Récit refusé');
  // A phone can paste invisible text that survives trim(). Check visibility
  // without stripping joiners inside emoji or changing the submitted story.
  if(typeof story!=='string'||story.trim().length>280||typeof trueStory!=='boolean'||
     !/[^\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/u.test(story))
    throw Error('Anecdote invalide');
  return {...state,phase:'vote',story:story.trim(),trueStory,votes:state.seats.map(()=>null)};
}

export function guessBluff(state,uid,guess){
  const seat=seatOf(state,uid);
  if(state.phase!=='vote'||seat===state.narrator||typeof guess!=='boolean'||state.votes[seat]!==null)
    throw Error('Vote refusé');
  const votes=state.votes.slice();
  votes[seat]=guess;
  if(votes.some((v,i)=>i!==state.narrator&&v===null))return {...state,votes};

  // One point per correct guess. The storyteller scores once per fooled player.
  const points=votes.map(v=>Number(v===state.trueStory));
  const fooled=points.length-1-points.reduce((a,b)=>a+b,0);
  points[state.narrator]=fooled;
  const {votes:discard,...result}=state;
  return {...result,phase:'reveal',points};
}

export function publicBluff(state){
  const {phase,seats,narrator}=state;
  if(state.skipped)return {phase,names:seats.map(p=>p.name),narrator,skipped:state.skipped};
  return {
    phase,names:seats.map(p=>p.name),narrator,
    ...(phase==='story'?{}:{story:state.story}),
    ...(phase==='vote'?{received:state.votes.filter(v=>v!==null).length}:{}),
    ...(phase==='reveal'?{trueStory:state.trueStory,fooled:state.points[narrator]}:{})
  };
}

export function playerBluff(state,uid){
  const seat=seatOf(state,uid);
  return {...publicBluff(state),seat,
    ...(state.phase==='vote'&&seat!==state.narrator?{hasVoted:state.votes[seat]!==null}:{}),
    ...(state.phase==='reveal'&&!state.skipped?{points:state.points[seat]}:{})};
}

// One turn per narrator, in the order supplied by the room. Keep individual
// scores private so the display cannot expose guesses through score changes.
export function grandBluff(players,{clock=Date.now}={}){
  let state=startBluff(players);
  const roster=state.seats;
  const prompts=inspirations.slice();
  for(let i=prompts.length-1;i>0;i--){
    const j=randomInt(i+1);
    [prompts[i],prompts[j]]=[prompts[j],prompts[i]];
  }
  const scores=roster.map(()=>0);
  // One entry per narrator, in reveal order. Never retain individual ballots.
  const completed=new Map();
  let round=1,deadline=time()+120000;
  function time(){
    const now=clock();
    if(!Number.isSafeInteger(now))throw Error('Horloge invalide');
    return now;
  }
  function advance(now){
    state=startBluff(roster,round);
    round++;
    deadline=now+120000;
  }
  function reveal(now){
    deadline=round===roster.length?null:now+12000;
  }
  function expire(now){
    if(deadline===null||now<deadline)return;
    if(state.phase==='reveal')return advance(now);
    // Discard the anecdote, truth and all incomplete ballots. A late poll
    // starts one new phase only, so returning players still see the verdict.
    const skipped=state.phase==='story'?'récit absent':'votes incomplets';
    state={phase:'reveal',seats:roster,narrator:state.narrator,skipped};
    reveal(now);
  }
  function tick(){expire(time());}
  function summary(view){
    view.round=round;
    view.deadline=deadline;
    if(state.phase==='reveal'&&round===roster.length){
      view.phase='fin';
      const best=Math.max(...scores);
      view.winners=best?view.names.filter((_,seat)=>scores[seat]===best):[];
    }
    return view;
  }
  function display(){
    return summary(publicBluff(state));
  }
  function phone(uid){
    const view=summary(playerBluff(state,uid));
    view.score=scores[view.seat];
    if(view.phase==='fin'){
      view.revealedStories=structuredClone([...completed.values()]);
      const fooled=completed.get(view.seat)?.fooled??0;
      view.narratorSkipped=!completed.has(view.seat);
      view.possibleGuesses=completed.size-Number(!view.narratorSkipped);
      view.personalResult={
        rank:1+scores.filter(n=>n>view.score).length,
        tied:scores.filter(n=>n===view.score).length>1,
        correct:view.score-fooled,
        fooled
      };
    }
    if(view.phase==='story'&&view.seat===view.narrator){
      // Three disjoint draws per narrator for a table of up to ten players.
      // Fresh array on each read, stable order even after a reconnect.
      view.inspirations=Array.from({length:3},(_,i)=>prompts[(3*view.seat+i)%prompts.length]);
      view.inspiration=view.inspirations[0];
    }
    if(view.phase==='reveal')view.canAdvance=view.seat===0;
    return view;
  }
  function act(uid,request){
    const seat=seatOf(state,uid);
    const now=time();
    expire(now);
    if(request?.round!==round)throw Error('Manche expirée');
    switch(request.type){
      case 'story':
        state=tellStory(state,uid,request.story,request.trueStory);
        deadline=now+45000;
        break;
      case 'vote':
        state=guessBluff(state,uid,request.guess);
        if(state.phase==='reveal'){
          reveal(now);
          completed.set(state.narrator,{
            round,name:roster[state.narrator].name,story:state.story,
            trueStory:state.trueStory,fooled:state.points[state.narrator]
          });
          state.points.forEach((value,i)=>{scores[i]+=value;});
        }
        break;
      case 'suite':
        if(seat!==0||state.phase!=='reveal'||round>=roster.length)
          throw Error('Transition refusée');
        advance(now);
        break;
      default:
        throw Error('Commande refusée');
    }
    return phone(uid);
  }
  return {act,phone,display,tick};
}
