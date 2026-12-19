import {randomInt} from 'node:crypto';

// Chaque paire complète « Tu préfères… ». L’ordre des réponses est aléatoire.
export const dilemmes=Object.freeze([
  ['Oublier le prénom de ton rendez-vous','Croiser six personnes qui te connaissent sous un surnom honteux'],
  ['Avoir les mains pleines de sauce quand ton téléphone sonne','Avoir la bouche pleine quand le micro passe à ta table'],
  ['Trouver la réponse du quiz une seconde trop tard','Donner la bonne réponse à la mauvaise équipe'],
  ['Être en chaussons sur toutes tes photos de vacances','Porter un bonnet de bain sur ta photo de permis'],
  ['Ne plus jamais avoir à faire la vaisselle','Ne plus jamais entendre « on mange où ? »'],
  ['Danser le slow sur du métal','Jouer de la guitare imaginaire sur une berceuse'],
  ['Perdre une partie d’échecs contre ton grille-pain','Te faire corriger en orthographe par ton frigo'],
  ['Raconter une blague en oubliant la chute','Raconter un film en commençant par la fin'],
  ['Avoir une poche qui fabrique des confettis','Avoir des chaussures qui laissent des traces de paillettes'],
  ['Connaître exactement la durée de chaque file d’attente','Savoir quelle place de parking va se libérer'],
  ['Récupérer ta collection de cartes de cour de récré','Rejouer une heure dans ta salle d’arcade préférée'],
  ['Avoir le hoquet pendant un spectacle de mime','Éternuer à chaque tentative de cache-cache'],
  ['Être la seule personne déguisée à la soirée','Être la troisième personne en costume de crevette'],
  ['Vivre au-dessus d’une école de claquettes','Habiter à côté d’un perroquet qui répète ton réveil'],
  ['Recevoir une raclette pour deux en plein mois d’août','Manger une glace sur le port en pleine tempête'],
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
  ['Faire un discours à chaque tournée','Faire une révérence à chaque passage du serveur'],
  ['Revivre ta première boum avec tes amis actuels','Faire découvrir ton bar préféré à ta bande de lycée'],
  ['Récupérer toutes tes pellicules jamais développées','Retrouver toutes les compilations que tu gravais sur CD'],
  ['Gagner un an de concerts au premier rang','Passer une soirée en coulisses avec ton groupe préféré'],
  ['Donner ton nom à un cocktail imbuvable','Voir ton portrait sur la porte des toilettes'],
  ['Perdre le dernier épisode enregistré sur ta VHS','Effacer ta sauvegarde juste avant le boss final'],
  ['Choisir tous les morceaux du juke-box sans pouvoir danser','Danser toute la nuit sur la playlist de tes parents'],
  ['Arbitrer une partie de pétanque sans mètre','Tenir les comptes d’une partie de tarot sans crayon'],
  ['Faire découvrir Internet à tes grands-parents en 1998','Expliquer le Minitel à des ados d’aujourd’hui'],
  ['Inventer la recette de la sauce secrète du bar','Décider du nom de chaque pizza de la carte'],
  ['Te retrouver seul dans le train de la chenille','Faire un tour de grande roue avec ton dentiste'],
  ['Garder les manteaux de tout le monde sur tes genoux','Surveiller les sacs de toute la bande sur la piste'],
  ['Vivre un mois avec un téléphone à touches','Garder ton smartphone un mois sans jamais dépasser 5 % de batterie'],
  ['Voir ton premier bulletin scolaire sur grand écran','Faire écouter ta première maquette de rap à tes collègues'],
  ['Déguster un plateau de fromages dans le noir','Goûter six sodas mystères à température ambiante'],
  ['Avoir un flipper dans ta cuisine','Installer une piste de bowling dans ton couloir'],
  ['Faire la première partie d’un humoriste sans texte','Remplacer le chanteur du groupe sans répétition'],
  ['Rater le but décisif en allant chercher les boissons','Voir le but en différé après avoir entendu tout le bar hurler'],
  ['Revoir ton film culte sans en connaître la fin','Réentendre ton album préféré pour la première fois'],
  ['Rester coincé dans la file du buffet derrière une équipe de rugby','Passer en premier avec une soucoupe en guise d’assiette'],
  ['Ouvrir un bar de plage avec tes cousins','Reprendre un refuge de montagne avec tes amis'],
  ['Avoir la dernière part de pizza sous le regard de sept amis','La laisser à celui qui vient de dire « j’ai plus faim »'],
  ['Gagner un concours de sosies sans savoir de qui','Finir deuxième à un concours de sosies de toi-même'],
  ['Porter le plateau quand tout le bar fait la ola','Traverser la piste avec un gâteau à trente bougies'],
  ['Jouer au poker avec des sourcils qui trahissent ton jeu','Bluffer face à la personne qui t’a appris à mentir'],
  ['N’avoir que des glaçons en forme de dentier','Boire dans une tasse qui porte le prénom de ton ex'],
  ['Faire un karaoké avec les paroles en rébus','Chanter en duo avec ton propre écho qui prend les aigus'],
  ['Avoir un dessous de verre qui traduit les regards','Avoir une serviette qui résume les potins en trois mots'],
  ['Repartir avec le vélo minuscule de la tombola','Gagner le jambon de six kilos le jour où ton frigo lâche'],
  ['Décrocher un rendez-vous grâce à ton meilleur jeu de mots','Séduire avec un tour de magie que tu ne sauras jamais refaire'],
  ['Recevoir les confidences de tous les habitués','Savoir ce qui se raconte à ta table quand tu vas aux toilettes'],
  ['Attendre tes amis qui disent « on se gare » depuis une heure','Dire au revoir à douze personnes puis rester encore une heure'],
  ['Passer une soirée dans un clip des années 80','Passer un week-end dans une sitcom des années 90'],
  ['Récupérer ta place en terrasse après chaque absence','Obtenir une prise libre dès que ton téléphone s’éteint'],
  ['Réaliser la pyramide de gobelets du siècle','Être celui qui la fait tomber dans un éternuement légendaire'],
  ['Être arbitre d’un débat sur la chocolatine à Rochefort','Défendre le beurre doux devant une tablée de Bretons'],
  ['Échanger ton rire avec celui de ton voisin de table','Échanger ton pas de danse avec celui du patron'],
  ['Faire une entrée de star dans le mauvais bar','Faire un signe à ton reflet en croyant reconnaître un pote'],
  ['Retrouver le titre qui te trotte dans la tête depuis dix ans','Pouvoir retirer une chanson de la tête de toute la table'],
  ['Gagner un tournoi avec le nom d’équipe de tes adversaires','Perdre en finale avec des maillots déjà brodés « champions »'],
  ['Pouvoir mettre la soirée en pause pour faire une sieste','Pouvoir rejouer les dix secondes qui ont fait rire tout le bar'],
  ['Revoir tes amis de collège le temps d’une récré','Revoir ta première équipe de boulot le temps d’une pause café'],
  ['Avoir ton prénom sur le record du flipper pendant vingt ans','Avoir ton rond de serviette au comptoir à vie'],
  ['Décrocher le fixe en plein flirt de ta sœur','Entendre ton père décrocher le fixe en plein flirt'],
  ['Faire le service en patins à roulettes','Changer un fût en costume de dinosaure gonflable'],
  ['Retrouver un mot doux dans ton vieux plumier','Retrouver un billet de cent francs dans ta vieille veste'],
  ['Recevoir une dédicace à la radio avec le mauvais prénom','Passer à la télé en arrière-plan avec le doigt dans le nez'],
  ['Avoir le droit de râler sur la musique une fois par soir','Pouvoir couper une seule chanson par an au premier refrain'],
  ['Faire un câlin au videur en le prenant pour ton cousin','Montrer ta carte d’identité à ton cousin en le prenant pour le videur'],
  ['Passer une heure à démêler des scoubidous','Passer dix minutes à chercher le début du rouleau de scotch'],
  ['Récupérer ta veste au vestiaire avec un numéro de téléphone dedans','Récupérer ta voix le lendemain d’un concert'],
  ['Faire le blind test avec les titres en morse','Reconnaître les tubes à la seule partie de triangle'],
  ['Laisser ton premier pseudo MSN sur l’ardoise du bar','Signer chaque addition avec ton adresse Skyblog'],
  ['Rattraper un verre au vol sans aucun témoin','Renverser ton verre au ralenti sur le direct du concert'],
  ['Couper le saucisson de la planche avec un fil à beurre','Étaler le pâté avec un médiator'],
  ['Avoir les doigts collants pendant tout le tournoi de fléchettes','Avoir le nez qui gratte à chaque fois que tu vises'],
  ['Faire les chœurs du groupe avec un kazoo','Assurer les percussions avec deux cuillères et un bol'],
  ['Garder ton animal virtuel en vie tout un festival','Finir le jeu du serpent dans le bus du retour'],
  ['Repartir du concert avec la liste des morceaux signée','Rentrer avec la baguette du batteur coincée dans ta capuche'],
  ['Écouter ton tube préféré avec un baladeur qui manque de piles','Le chanter en suivant un disque qui saute au refrain'],
  ['Gagner ton poids en cornichons au loto du bar','Gagner un mètre de réglisse chaque vendredi'],
  ['Répondre au téléphone du bar avec la voix du Père Noël','Annoncer la fermeture avec la voix du contrôleur du train'],
  ['Être le seul à connaître la chorégraphie du tube de l’été','Être le seul à ne pas la connaître au mariage de ta sœur'],
  ['Retrouver la peluche que tu avais perdue sur l’autoroute','Retrouver le copain de camping dont tu as oublié le nom'],
  ['Jouer une finale de billard avec une queue de la taille d’un crayon','Jouer une finale de ping-pong avec une poêle à crêpes'],
  ['Entendre la radio annoncer chaque matin la tenue que tu portes','Voir la météo du soir illustrée par ta coiffure du jour'],
  ['Décrocher le dernier billet du concert à côté de la sono','En avoir deux derrière un poteau'],
  ['Avoir un ouvre-bouteille qui réclame un mot de passe','Avoir une salière qui ne fonctionne que sous les applaudissements'],
  ['Faire la bise à toute la terrasse avant de trouver ta table','Serrer la main à ton meilleur pote après trois ans sans le voir'],
  ['Lancer un « bon appétit » au serveur qui repart','Répondre « toi aussi » au groupe qui te souhaite bon anniversaire'],
  ['Arriver au bar avec une étiquette de prix sur le front','En repartir avec la carte des desserts collée dans le dos'],
  ['Négocier le partage de l’addition avec six comptables','Choisir une date de sortie avec six intermittents du spectacle'],
  ['Devoir reconnaître tes potes au bruit de leur trousseau de clés','Reconnaître le serveur au seul bruit de ses baskets'],
  ['Trouver un vieux billet de festival dans un vinyle d’occasion','Découvrir un ticket de concert dans un paquet de chips'],
  ['Voir chaque « juste un verre » inscrit dans ton agenda jusqu’à 3 h','Recevoir un bilan de tes « j’arrive » avec ton retard moyen'],
  ['Devoir changer de chaise toutes les cinq minutes pour rester à l’ombre','Rester au soleil avec une trace de bronzage en forme de passoire'],
  ['Ne pouvoir applaudir qu’avec les pieds','Ne pouvoir siffler qu’en aspirant une nouille'],
  ['Entrer dans le bar le jour où tout le monde parle en rimes','Y travailler le soir où tout le monde paie en énigmes'],
  ['Signer des autographes pour un groupe dont tu ignores le nom','Faire visiter Rochefort à des gens persuadés que tu es le maire'],
  ['Taper dans la main de quelqu’un qui appelait le serveur','Lever ton verre à un inconnu qui nettoyait ses lunettes'],
  ['Faire un brin de causette avec chaque portrait du bar','Écouter le récit de carrière d’une vieille cible de fléchettes'],
  ['Faire la fermeture avec les copains de ton premier boulot','Faire l’ouverture avec les copains de ta dernière soirée'],
  ['Récupérer ta pièce coincée dans le baby-foot en 1997','Récupérer le point que ton grand frère refuse de compter depuis 1997'],
  ['Ouvrir une bouteille de champagne avec un public de démineurs','Découper le gâteau devant douze pâtissiers'],
  ['Devoir porter le costume de la mascotte pendant la finale','Devoir consoler la mascotte adverse après le match'],
  ['Avoir ton poids en jetons de caddie','Trouver toujours deux euros dans la doublure de ta veste'],
  ['Mettre une pièce dans la tirelire à chaque « du coup »','Faire une pompe à chaque « en vrai »'],
  ['Revivre un mercredi au vidéoclub avec dix francs','Revivre un samedi chez le disquaire avec un bon cadeau'],
  ['Faire deviner une chanson en tapant sur tes joues','Faire deviner un film avec les objets de la table'],
  ['Avoir un voisin de table qui finit tes phrases','Avoir un voisin qui les répète au passé simple'],
  ['Porter les alliances au mariage de tes ex','Tenir le livre d’or à la retraite de ton pire patron'],
  ['Avoir le droit de piquer une frite dans chaque assiette','Recevoir toutes les cerises des cocktails de la soirée'],
  ['Accueillir tes beaux-parents avec un tatouage temporaire raté','Accueillir ton patron avec un masque au concombre'],
  ['Te faire livrer une pizza au milieu d’un cours de sport','Te faire livrer un tapis de course au milieu d’une soirée pizza'],
  ['Avoir une télé qui coupe le son dès que tu parles','Avoir un canapé qui te déplie un lit dès que tu bâilles'],
  ['Retourner au camping avec la tente de tes quinze ans','Retourner en colo avec tes collègues de bureau'],
  ['Retrouver le goût du sirop de ton enfance','Retrouver la recette des crêpes de la fête de ton école'],
  ['Laisser ta grand-mère rédiger ta bio de rencontre','Laisser ton premier amour rédiger ton CV'],
  ['Servir le café dans des bols de soupe','Servir la soupe dans des dés à coudre'],
  ['Devoir faire la courte échelle au chanteur pour monter sur scène','Le voir plonger dans la foule alors que tu es tout seul devant'],
  ['Voir les sous-titres de toutes les conversations en boîte','Pouvoir baisser le volume des gens qui parlent au cinéma'],
  ['Gagner une partie de pétanque avec une orange','Perdre aux fléchettes contre un pirate qui vise avec le mauvais œil'],
  ['Passer une soirée à la table des magiciens qui débutent','Passer un repas entre deux ventriloques qui se disputent'],
  ['Avoir une photo de classe avec toute ta bande actuelle','Réunir ta classe de CM2 pour refaire la photo à taille adulte'],
  ['Faire cent mètres en marche arrière pour saluer un pote','Faire le tour du quartier pour éviter une connaissance bavarde'],
  ['Te faire tatouer le plan du métro de Paris','Garder le tampon de la boîte de nuit sur le front pendant cinq ans'],
  ['Repasser ton brevet avec les connaissances de ce soir','Refaire ton premier rencard avec les conseils de cette table'],
  ['Ouvrir le bal en rollers sur de la moquette','Finir le slow en chaussettes sur du parquet ciré'],
  ['Jouer ta tournée à pile ou face avec une pièce en chocolat','La jouer au bras de fer contre le batteur'],
  ['Récupérer le dernier autocollant de ton album de foot','Savoir enfin qui t’a piqué ta plus belle bille'],
  ['Revivre la soirée de tes dix-huit ans avec un appareil photo jetable','Revivre celle de tes parents avec un droit de veto sur les photos'],
  ['Avoir un videur qui réclame ton carnet de correspondance','Avoir un serveur qui fait signer ta note par tes parents'],
  ['Faire passer un mot doux par toute la terrasse','Le dicter à ton téléphone à côté de la sono'],
  ['Choisir le parfum des bonbons qui piquent','Décider des blagues imprimées sur les papillotes'],
  ['Passer le réveillon avec un coucou suisse qui avance','Faire le décompte de minuit avec un sablier de jeu de société'],
  ['Devoir ranger la salle après un concours de confettis','Devoir trier les chaussettes après une soirée trampoline'],
  ['Remplacer le cri du coq par le solo de ton choix','Remplacer la musique d’attente de ta banque par ta voix'],
  ['Être le seul de la bande à savoir lire une carte routière','Être le seul à savoir replier la tente deux secondes']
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
  const questions=draw(), scores=ids.map(()=>0), votes=new Map(), history=[];
  const played=ids.map(()=>0);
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
      if(majority!==null){
        for(const [i,{guess}] of votes){
          played[i]++;
          if(Number(guess)===majority)scores[i]++;
        }
      }
    }
    history.push({round,options:questions[round-1],...result});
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
      v.history=structuredClone(history);
      const best=Math.max(...scores);
      v.winners=best?names.filter((_,i)=>scores[i]===best):[];
    }
    return v;
  }
  function phone(uid){
    const i=seat(uid);
    const view={...display(),score:scores[i],sent:votes.has(i),canAdvance:i===0&&phase==='verdict'};
    if(phase==='fin'){
      view.scores=scores.slice();
      const ties=history.filter(r=>r.majority===null).length;
      const skipped=history.filter(r=>r.skipped).length;
      view.personalResult={correct:scores[i],played:played[i],ties,skipped,
        missed:history.length-ties-skipped-played[i]};
    }
    return view;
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
