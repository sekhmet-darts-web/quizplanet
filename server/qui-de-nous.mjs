import {randomInt} from 'node:crypto';

export const questions=Object.freeze([
  'Qui de nous chercherait son téléphone avec la lampe de son téléphone ?',
  'Qui de nous réussirait à négocier la garde alternée du trophée des fléchettes ?',
  'Qui de nous dirait « je goûte juste » avant de repartir avec la moitié du dessert ?',
  'Qui de nous sortirait un mètre pour vérifier la taille du sandwich de trente centimètres ?',
  'Qui de nous répondrait « toi aussi » au serveur qui lui souhaite bon appétit ?',
  'Qui de nous aurait encore son mot de passe MSN en tête mais pas son code de vélo ?',
  'Qui de nous partirait pour un week-end à l’île de Ré avec une valise pour six mois ?',
  'Qui de nous apprendrait toute une chorégraphie pour huit secondes de vidéo ?',
  'Qui de nous trouverait un cousin commun avec la personne qui attend derrière au bar ?',
  'Qui de nous aurait un avis tranché sur le sens du rouleau de papier toilette ?',
  'Qui de nous finirait par servir de traducteur entre deux touristes qui parlent la même langue ?',
  'Qui de nous prétexterait une poussière dans l’œil devant une pub de Noël ?',
  'Qui de nous pourrait faire tenir toute une soirée dans un message vocal de vingt minutes ?',
  'Qui de nous réserverait le dernier créneau du bowling pour jouer avec les barrières sans témoins ?',
  'Qui de nous saurait faire croire à toute la table que le fort Boyard a un code postal secret ?',
  'Qui de nous annoncerait « je suis devant » depuis la terrasse du mauvais bar ?',
  'Qui de nous demanderait la revanche au baby-foot après avoir juré que le score ne comptait pas ?',
  'Qui de nous retrouverait le titre du tube oublié en faisant « na na na » à la table voisine ?',
  'Qui de nous arriverait à caler la table avec sa carte de fidélité de 2008 ?',
  'Qui de nous dirait « je reviens » et finirait à la batterie avec le groupe ?',
  'Qui de nous ferait trois fois le tour du bar pour dire au revoir à tout le monde ?',
  'Qui de nous donnerait un prénom à la dernière frite de la planche ?',
  'Qui de nous réussirait à lancer une ola à une table de trois ?',
  'Qui de nous improviserait un solo de guitare avec une baguette de pain ?',
  'Qui de nous organiserait un tournoi de pierre-feuille-ciseaux pour choisir la prochaine chanson ?',
  'Qui de nous pourrait reconnaître son vélo au bruit de la sonnette dans une foule ?',
  'Qui de nous a le plus de chances de finir sur la photo de mariage de parfaits inconnus ?',
  'Qui de nous saurait encore écrire un SMS les yeux fermés sur un téléphone à touches ?',
  'Qui de nous transformerait un ticket de caisse en avion de compétition ?',
  'Qui de nous pourrait faire danser toute la terrasse sur la sonnerie du four ?',
  'Qui de nous prendrait le micro pour remercier les glaçons à la fin de la soirée ?',
  'Qui de nous se présenterait à une soirée années 90 avec un vrai magnétoscope ?',
  'Qui de nous ferait signer un autographe au sosie du sosie de sa star préférée ?',
  'Qui de nous préparerait un diaporama pour expliquer pourquoi il faut commander des nachos ?',
  'Qui de nous inventerait une poignée de main secrète avec le serveur ?',
  'Qui de nous saurait commenter une course de glaçons comme une finale olympique ?',
  'Qui de nous aurait déjà trouvé un nom de groupe avant même de savoir jouer ?',
  'Qui de nous ferait du karaoké sur la musique d’attente du dentiste ?',
  'Qui de nous viendrait en tenue de gala pour inaugurer un nouveau tabouret ?',
  'Qui de nous garderait un dessous de verre en souvenir de chaque ville visitée ?',
  'Qui de nous proposerait de rentrer en pédalo après une soirée à Rochefort ?',
  'Qui de nous inventerait un hymne national pour la table du fond ?',
  'Qui de nous pourrait faire applaudir une machine à café après un expresso réussi ?',
  'Qui de nous lancerait une collecte pour offrir un manteau au bonhomme de neige ?',
  'Qui de nous résoudrait un mystère de chaussette disparue avec un tableau en liège et du fil rouge ?',
  'Qui de nous aurait encore un Tamagotchi bien nourri au fond d’un tiroir ?',
  'Qui de nous pourrait ouvrir un musée avec les objets trouvés dans ses poches ?',
  'Qui de nous improviserait une visite guidée de Rochefort depuis le petit train du manège ?',
  'Qui de nous commanderait un verre d’eau avec un petit parasol pour se sentir en vacances ?',
  'Qui de nous soufflerait sur une carte bancaire qui ne passe pas, comme sur une vieille cartouche ?',
  'Qui de nous inviterait le chien du bar à choisir son partenaire de pétanque ?',
  'Qui de nous apporterait une loupe pour lire les règles du mini-golf ?',
  'Qui de nous aurait une playlist de secours pour les pannes de blind test ?',
  'Qui de nous ferait pousser du basilic dans la coupe gagnée au tournoi de fléchettes ?',
  'Qui de nous réussirait à faire rire la personne chargée de la photo du passeport ?',
  'Qui de nous se souviendrait des répliques du film, y compris du message anti-piratage de la VHS ?',
  'Qui de nous apprendrait à dire « encore une partie » en douze langues avant de partir en voyage ?',
  'Qui de nous donnerait des conseils de stationnement à un robot aspirateur ?',
  'Qui de nous sortirait un jeu de cartes dès que le feu piéton passe au rouge ?',
  'Qui de nous se ferait offrir la recette du cocktail en échange de celle de son gâteau au yaourt ?',
  'Qui de nous pourrait reproduire le bruit du modem des années 90 à la demande ?',
  'Qui de nous tiendrait la porte du bar à quelqu’un encore de l’autre côté de la place ?',
  'Qui de nous ferait une haie d’honneur à la première pizza de la soirée ?',
  'Qui de nous achèterait un canard de bain pour tester la marée dans le port ?',
  'Qui de nous aurait déjà prévu le signe de ralliement du groupe en cas de brouillard en terrasse ?',
  'Qui de nous rembobinerait une cassette avec un stylo en moins de temps qu’il ne faut pour servir un demi ?',
  'Qui de nous crierait « bingo » en voyant le numéro de sa commande sur le ticket ?',
  'Qui de nous comparerait le prix de la planche en francs avant de se resservir en saucisson ?',
  'Qui de nous aurait encore un compte à régler avec le niveau sur la glace sur sa vieille console ?',
  'Qui de nous ferait passer un mot plié en quatre au bout du comptoir comme en sixième ?',
  'Qui de nous tenterait de zoomer avec deux doigts sur la carte en papier des cocktails ?',
  'Qui de nous réclamerait la vidéo au ralenti pour départager deux joueurs de chifoumi ?',
  'Qui de nous se ferait un collier avec les bonbons du bol avant de les manger un par un ?',
  'Qui de nous se tromperait de refrain au karaoké et accuserait le prompteur d’avoir changé les paroles ?',
  'Qui de nous garderait une pièce dans la poche au cas où une borne d’arcade ferait son retour ?',
  'Qui de nous saurait encore plier une cocotte en papier pour prédire qui va payer la tournée ?',
  'Qui de nous arriverait avec un appareil jetable et ferait développer les photos trois ans plus tard ?',
  'Qui de nous sortirait sa plus belle voix de radio pour annoncer que les toilettes sont libres ?',
  'Qui de nous refuserait de jeter un vieux téléphone à cause de son record au jeu du serpent ?',
  'Qui de nous monterait une pyramide de gobelets avant de réaliser que son verre est tout en bas ?',
  'Qui de nous signerait le plâtre d’un inconnu et repartirait avec une invitation à son anniversaire ?',
  'Qui de nous mettrait son blouson sur un tabouret pour réserver une place à son sac ?',
  'Qui de nous finirait la grille de mots croisés oubliée par le client précédent ?',
  'Qui de nous reconnaîtrait son cartable de primaire à la seule odeur de la colle aux amandes ?',
  'Qui de nous inventerait une météo de terrasse avec un risque de cacahuètes sous les rafales ?',
  'Qui de nous demanderait un joker pour se souvenir de son propre pseudo ?',
  'Qui de nous saurait encore taper le rythme du générique de son dessin animé avec deux cuillères ?',
  'Qui de nous planterait le noyau de son olive en espérant ne plus jamais payer l’apéro ?',
  'Qui de nous tenterait de payer la tournée avec les billets du jeu de société ?',
  'Qui de nous aurait gravé un CD « Tubes de l’été » avec douze fois la même chanson ?',
  'Qui de nous dirait « laisse, je gère » juste avant de rentrer la boule blanche au billard ?',
  'Qui de nous réclamerait un mot des parents pour autoriser un pote à partir avant minuit ?',
  'Qui de nous aurait encore son adresse de blog du collège brodée sur une trousse ?',
  'Qui de nous ferait tourner le plateau de fromages pour avoir le dernier morceau de son côté ?',
  'Qui de nous rentrerait avec le numéro du bar enregistré sous « Maman » ?',
  'Qui de nous donnerait un coup de hanche au flipper avant même de lancer la bille ?',
  'Qui de nous reconnaîtrait sa classe sur une vieille photo rien qu’aux coupes de cheveux ?',
  'Qui de nous dessinerait le trajet du retour sur la vitre embuée juste avant que le serveur ne l’essuie ?',
  'Qui de nous sortirait son album de foot de 1998 pour prouver qu’il lui manque toujours un gardien ?',
  'Qui de nous jouerait les espions au bar avec deux trous pour les yeux dans le journal du jour ?',
  'Qui de nous ferait les chœurs au karaoké depuis la file des toilettes ?',
  'Qui de nous garderait un écouteur libre pour partager la musique de son baladeur ?',
  'Qui de nous attendrait le bip du répondeur pour chanter la fin du refrain ?',
  'Qui de nous ferait une demande de slow par fax au DJ de la soirée ?',
  'Qui de nous saurait encore faire passer un ressort en plastique de marche en marche ?',
  'Qui de nous sortirait une flûte à bec du collège pour rejoindre le bœuf de fin de soirée ?',
  'Qui de nous organiserait un covoiturage pour les trois personnes qui habitent au-dessus du bar ?',
  'Qui de nous cacherait une dédicace dans la liste des chansons du juke-box ?',
  'Qui de nous finirait par tricoter une écharpe aux couleurs de son équipe de fléchettes ?',
  'Qui de nous se lèverait pour retourner le disque alors que la musique vient du téléphone ?',
  'Qui de nous ferait goûter sa limonade à la table comme un grand cru ?',
  'Qui de nous garderait un rond de serviette à son nom au comptoir ?',
  'Qui de nous demanderait un stylo pour corriger une faute sur le tatouage du videur ?',
  'Qui de nous se ferait éliminer du blind test en criant la réponse dans le micro de l’animateur ?',
  'Qui de nous essaierait de scanner le motif de la chemise du serveur pour avoir la carte ?',
  'Qui de nous commanderait « comme d’habitude » le soir de l’ouverture du bar ?',
  'Qui de nous finirait par avouer que son fameux pas de danse vient d’une guêpe dans son pantalon ?',
  'Qui de nous proposerait de diviser l’addition par six alors qu’on est cinq pour payer moins cher ?',
  'Qui de nous ferait semblant de s’étirer après avoir fait coucou à un inconnu qui saluait quelqu’un derrière ?',
  'Qui de nous mettrait une alarme pour penser à rentrer et appuierait sur « répéter » jusqu’à la fermeture ?',
  'Qui de nous ferait le tour des tables pour retrouver le propriétaire d’un parapluie qui est le sien ?',
  'Qui de nous appellerait le bar depuis la terrasse pour demander qu’on baisse le soleil ?',
  'Qui de nous dirait « ça ne pique pas du tout » avec les yeux pleins de larmes et le nez qui coule ?',
  'Qui de nous laisserait passer trois personnes au comptoir pour répéter sa commande dans sa tête ?',
  'Qui de nous se vexerait de voir le chien du bar préférer quelqu’un qui a du jambon ?',
  'Qui de nous tenterait de faire démarrer la soirée mousse avec le savon des toilettes ?',
  'Qui de nous soufflerait les bougies par réflexe le jour de l’anniversaire de quelqu’un d’autre ?',
  'Qui de nous rangerait ses sous-bocks par ordre de rareté pour les jouer comme des pogs ?',
  'Qui de nous lancerait un concours de grimaces dès que la boule à facettes renvoie son reflet ?',
  'Qui de nous irait réclamer son quart d’heure de gloire au DJ avec une démo sur MiniDisc ?',
  'Qui de nous donnerait le numéro fixe de ses parents en essayant de dicter le sien ?',
  'Qui de nous saurait encore faire un scoubidou avec les deux pailles de son cocktail ?',
  'Qui de nous écrirait « vu à la télé » sur la carte après trois secondes dans le journal régional ?',
  'Qui de nous refuserait de changer de place à la mi-temps parce que la France gagne depuis qu’il y est ?',
  'Qui de nous repérerait une ancienne aventure en terrasse et se cacherait derrière la carte des desserts ?',
  'Qui de nous ferait un concours de lancer de noyaux de cerise avec les règles officielles de la pétanque ?',
  'Qui de nous ressortirait son vieux survêtement à pressions pour une entrée spectaculaire au karaoké ?',
  'Qui de nous serait capable de rater le dernier bus en racontant comment ça lui est arrivé la veille ?',
  'Qui de nous irait au photomaton avec toute la table et ne garderait que la photo du rideau ?',
  'Qui de nous se rappellerait le prix exact du bonbon à la boulangerie mais jamais celui de sa tournée ?',
  'Qui de nous regarderait sous son verre pour connaître son âge comme à la cantine ?',
  'Qui de nous ferait un appel en absence à toute la bande pour dire « je suis au bar » et économiser son forfait ?',
  'Qui de nous écrirait le prénom de son flirt sur son bras et demanderait une éponge cinq minutes après ?',
  'Qui de nous commencerait à danser le madison au beau milieu du passage des serveurs ?',
  'Qui de nous apporterait sa propre craie au billard sans savoir de quel côté la mettre ?',
  'Qui de nous lancerait le chronomètre de sa montre à calculatrice pour surveiller la cuisson du camembert ?',
  'Qui de nous demanderait une deuxième paille pour faire de la plongée dans la mousse ?',
  'Qui de nous raconterait son premier baiser en oubliant le prénom mais en précisant la marque du chewing-gum ?',
  'Qui de nous transformerait la corbeille à pain en panier de basket pour ses boulettes de serviette ?',
  'Qui de nous irait chercher un tabouret pour chanter au micro resté à la hauteur du chanteur précédent ?',
  'Qui de nous sortirait son vieux compas pour partager une pizza en sept parts égales ?',
  'Qui de nous aurait encore le réflexe de lever le doigt pour aller aux toilettes ?',
  'Qui de nous reconnaîtrait son prof de sport à sa façon de siffler un taxi ?',
  'Qui de nous attendrait la fin de la pub au bar pour aller chercher un truc dans le frigo du patron ?',
  'Qui de nous dessinerait un cœur en ketchup avant de se faire larguer par texto ?',
  'Qui de nous serait capable de vendre une place au premier rang pour regarder deux potes monter une tente ?',
  'Qui de nous essaierait de faire passer sa vieille carte de cantine pour un pass VIP ?',
  'Qui de nous aurait déjà préparé son discours de victoire avant de gratter son ticket ?',
  'Qui de nous ferait des confettis avec les photos de son ex pour fêter son célibat ?',
  'Qui de nous glisserait un mot d’excuse sous le baby-foot après avoir marqué contre son camp ?',
  'Qui de nous ressortirait ses baskets à roulettes pour doubler tout le monde à la dernière tournée ?',
  'Qui de nous entendrait « on partage une planche » et reviendrait de la plage avec un surf ?'
]);

// One server instance per table. Only an authenticated caller supplies uid.
export function quiDeNous(players,{clock=Date.now}={}){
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
  const deck=questions.slice();
  for(let i=0;i<5;i++){
    const j=randomInt(i,deck.length);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  function time(){
    const t=clock();
    if(!Number.isSafeInteger(t))throw Error('Horloge invalide');
    return t;
  }
  const scores=names.map(()=>0),ballots=new Map(), highlights=[];
  let round=1,phase='vote',deadline=time()+30000,totals=null;
  function seat(uid){
    const i=ids.indexOf(uid);
    if(i<0)throw Error('Joueur inconnu');
    return i;
  }
  function close(now){
    // Suppress results when fewer than three ballots were submitted.
    const entry={round,question:deck[round-1]};
    if(ballots.size>=3){
      totals=names.map(()=>0);
      for(const index of ballots.values())totals[index]++;
      totals.forEach((value,i)=>{scores[i]+=value;});
      const votes=Math.max(...totals);
      highlights.push({...entry,leaders:names.filter((_,i)=>totals[i]===votes),votes});
    }else highlights.push({...entry,skipped:true});
    ballots.clear();
    phase=round===5?'fin':'verdict';
    deadline=phase==='fin'?null:now+8000;
  }
  function next(now){
    round++;
    phase='vote';
    deadline=now+30000;
    totals=null;
  }
  function advance(now){
    if(deadline===null||now<deadline)return;
    if(phase==='vote')close(now);
    else next(now);
  }
  function tick(){advance(time());}
  function display(){
    const v={round,phase,deadline,question:deck[round-1],names:names.slice(),scores:scores.slice()};
    if(phase==='vote')v.received=ballots.size;
    else if(totals)v.totals=totals.slice();
    else v.skipped=true;
    if(phase==='fin'){
      v.winners=scores.some(Boolean)?names.filter((_,i)=>scores[i]===Math.max(...scores)):[];
      v.highlights=structuredClone(highlights);
    }
    return v;
  }
  function phone(uid){
    const i=seat(uid);
    const view={...display(),seat:i,sent:ballots.has(i),canAdvance:i===0&&phase==='verdict'};
    if(phase==='fin'){
      const leads=highlights.filter(entry=>entry.leaders?.includes(names[i]))
        .map(({round,question,votes,leaders})=>({round,question,votes,tied:leaders.length>1}));
      view.personalResult={leads};
    }
    return view;
  }
  function act(uid,request){
    const i=seat(uid),now=time();
    advance(now);
    if(request?.round!==round)throw Error('Manche expirée');
    const {type,index}=request;
    if(type==='vote'&&phase==='vote'){
      if(!Number.isInteger(index)||index<0||index>=ids.length||i===index||ballots.has(i))
        throw Error('Vote refusé');
      ballots.set(i,index);
      if(ballots.size===names.length)close(now);
    }else if(type==='suite'&&phase==='verdict'&&i===0)next(now);
    else throw Error('Commande refusée');
    return phone(uid);
  }
  return {act,phone,display,tick};
}
