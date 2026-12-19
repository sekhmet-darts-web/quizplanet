import {randomInt} from 'node:crypto';

// All portraits are fictional. Neither the story nor the verdict uses a player's name.
export const talents = Object.freeze([
  'réussit à faire entrer tout le monde dans la conversation sans interrompre personne',
  'sait réaliser un portrait ressemblant avec trois traits de ketchup',
  'se rappelle exactement qui a avancé quoi pour les vacances de 2012',
  'sait porter trois pizzas à vélo sans que le fromage glisse',
  'devine le poids du panier garni au gramme près',
  'transforme les restes du dimanche en brunch de palace',
  'peut démêler une guirlande de Noël en moins de trente secondes',
  'sait apprendre la salsa à quelqu’un qui a deux pieds gauches',
  'a toujours une bonne excuse pour te sortir d’un rendez-vous interminable',
  'réussit à rattraper une assiette qui tombe sans perdre une seule cacahuète',
  'retrouve le morceau que tu cherches avec seulement deux mots du refrain',
  'sait gagner une partie de billard sans froisser la personne qui perd',
  'tient une table de douze en haleine avec une anecdote de trois secondes',
  'a le numéro de la seule pizzeria encore ouverte après le concert',
  'fait des photos de groupe où personne ne ferme les yeux',
  'sait lire sur les lèvres à l’autre bout d’un bar bondé',
  'sait réparer un baby-foot avec une pièce de deux euros',
  'se souvient du prénom de tous les chiens du quartier',
  'fait apparaître des frites dès que quelqu’un dit « j’ai un petit creux »',
  'trouve toujours une terrasse au soleil, même en novembre',
  'a gagné le concours régional de blind test avec un casque de chantier',
  'connaît le dernier bus de chaque ville de France',
  'fabrique des dessous de verre en origami qui absorbent vraiment',
  'retrouve les vestes perdues à la seule odeur de leur poche gauche',
  'sait découper une pizza en sept parts parfaitement égales',
  'transforme les silences gênants en solos de saxophone',
  'a toujours une batterie externe chargée à 100 %',
  'peut porter six verres sans renverser une goutte',
  'fait des crêpes aussi grandes que la table',
  'reconnaît toutes les chansons des années 90 dès la première note',
  'a un don pour choisir la file qui avance le plus vite',
  'gagne des peluches à la pince du premier coup',
  'sait calmer un distributeur de boissons qui a avalé une pièce',
  'fait des imitations de mouettes qui attirent les touristes',
  'trouve le bon câble dès la première fouille du tiroir',
  'fait rire toute une salle avec une seule marionnette en chaussette',
  'sait caler une table bancale avec un seul pli de ticket de caisse',
  'trouve un nom d’équipe qui fait rire même les adversaires',
  'te souffle la bonne sortie aux fléchettes avant que tu aies fini de compter',
  'peut sauver un karaoké en panne en faisant les chœurs et la guitare',
  'a toujours de quoi enlever une tache de café sur une chemise blanche',
  'sait ouvrir une bouteille de limonade avec une autre bouteille de limonade',
  'connaît le coin de la plage où les sandwichs restent sans sable',
  'déniche des places côte à côte quand le cinéma affiche complet',
  'écrit des mots d’excuse que même la boulangère garde en souvenir',
  'réussit les ricochets avec des galets que tout le monde a rejetés',
  'sait remettre une chaîne de vélo sans se salir les mains',
  'fait tenir le matériel de tout un groupe de rock dans une Twingo',
  'fabrique des roses en serviette qui tiennent debout dans un dé à coudre',
  'organise des fêtes surprises sans vendre la mèche sur le groupe de discussion',
  'retrouve ta voiture dans un parking de festival au premier essai',
  'sait plier un drap-housse en un carré impeccable',
  't’apprend à siffler avec les doigts en une pause café',
  'décroche le dernier appartement avec vue sur mer au prix du camping',
  'monte une tente dans le noir sans réveiller les voisins',
  'prépare une mousse au chocolat qui fait oublier la rupture de la veille',
  'fait une tresse parfaite dans un train en marche',
  'répare les lunettes cassées juste avant la photo de classe',
  'sait retirer le noyau d’une cerise avec une paille',
  'trouve des cadeaux qui font pleurer de joie avec un budget de cinq euros',
  'te gagne une journée de congé en négociant avec ton patron',
  'élimine les pubs de tes vieilles VHS sans couper le début du film',
  'reconnaît le meilleur melon du marché rien qu’en le soupesant',
  'fait pousser du basilic même dans une cuisine sans fenêtre',
  'répare les fermetures éclair coincées sans sacrifier la doublure',
  'fait surgir un arc-en-ciel avec un tuyau d’arrosage',
  'te donne confiance pour monter sur scène le soir du tremplin rock',
  'transforme une vieille palette en bar de jardin en une matinée',
  'sait faire passer le hoquet avant la fin du premier couplet',
  'déniche ton parfum de glace préféré même en plein mois de janvier',
  'te refait le plan du labyrinthe de la fête foraine sur un sous-bock',
  'réussit à décoller une vignette de foot sans arracher la page de ton album',
  'fait sonner tout un orchestre avec huit bouteilles et une petite cuillère',
  'rembobine une cassette au crayon jusqu’au début exact de ton slow préféré',
  'te dessine un lion dans la mousse du café avec un cure-dent',
  'te récupère la bague tombée dans la grille de la terrasse avec un lacet',
  'reproduit le bruit du sabre laser avec une simple paille',
  'sait mettre une housse de couette sans disparaître à l’intérieur',
  'te trouve une rime avec ton prénom pour le refrain du groupe',
  'réussit à sortir un cornichon du fond du bocal sans se mouiller les doigts',
  'répare la sangle de ta guitare avec une ceinture avant le premier morceau',
  'gagne au jeu des sept erreurs avant même que le café arrive',
  'fait rentrer le parasol dans sa housse du premier coup',
  'sait écrire ton prénom à l’envers sur la vitre embuée du café',
  'te retrouve le code du dernier niveau de ton jeu vidéo de 1994',
  'remet ton vieux flipper à niveau avec deux pièces de dix centimes',
  'fait une boule à facettes avec les CD rayés de ta première voiture',
  'sait faire tourner un plateau de bar sur un doigt en dansant le twist',
  'te recoud un bouton de chemise avec le fil d’un sachet de thé',
  'gagne des parties gratuites au juke-box en réparant le monnayeur pour le patron',
  'sait faire passer un canapé dans la cage d’escalier sans retirer les pieds',
  'te fabrique une broche de festival avec une capsule et une épingle',
  'reconnaît le marchand de glaces à la mélodie bien avant le reste du camping',
  'retrouve le chemin du gîte en suivant les clochers sur une vieille carte routière',
  'peut accorder une guitare en se fiant à la tonalité du téléphone fixe',
  'te refait la piste de danse du bal de promo en miniature avec des sucres',
  'fait sauter les bouchons de fête pile sur le dernier coup de minuit',
  'sait lire le menu à la craie même après une averse sur la terrasse',
  'récupère le médiator tombé dans la guitare en une seule secousse',
  'fait repartir ton baladeur en nettoyant les contacts avec une gomme',
  'récupère la balle du baby-foot coincée au milieu sans faire de roulette',
  'te trouve une chaise en terrasse le soir de la fête de la Musique',
  'sait verser une grenadine en trois couches dignes d’un coucher de soleil',
  'fait danser les deux familles avant même l’arrivée des mariés',
  'sait faire passer un plateau de nachos au premier rang sans perdre une chips',
  'reconnaît ta clé parmi trente trousseaux oubliés au comptoir',
  'déniche un duo de karaoké où tu n’as que deux mots à chanter',
  'trouve une prise libre au bar un soir de finale à la première tentative',
  'fait tenir un château de cartes sur la table juste à côté des enceintes',
  'découpe une rondelle de citron si fine que tu peux lire le menu à travers',
  'te gagne la peluche géante de la tombola avec le ticket que tu allais jeter',
  'connaît le seul coin du bar où tu entends tes potes et le solo de guitare',
  'te fabrique une sourdine pour les maracas du petit dernier avec deux moufles',
  'fait tenir un concours de limbo dans le couloir du bar sans bloquer les toilettes',
  'peut nommer les sept nains même sous la pression du dernier point du quiz',
  'te retrouve la chanson de ta première boum sur un vieux 45 tours',
  'sait convaincre le DJ de passer un slow juste quand tu as le courage de te lancer',
  'a toujours une paire de baskets de secours à ta taille après trois heures de danse',
  'rattrape ton téléphone avant qu’il ne plonge dans la sauce au poivre',
  'transforme le tableau des scores en caricature de toute l’équipe à la mi-temps',
  'sait faire rebondir un bouchon de liège jusque dans la poche de sa veste',
  'te déniche le seul banc sec du port après une journée de pluie',
  'peut enlever le bracelet du festival sans couper le tissu ni te déboîter le pouce',
  'connaît une recette de cocktail sans alcool qui fait applaudir les citrons',
  'te fait gagner au concours de grimaces en restant derrière le jury',
  'sait éplucher une orange en une seule spirale de la longueur du comptoir',
  'reconnaît le parfum d’un sirop au bruit de la pompe derrière le comptoir',
  'sait faire taire le micro qui siffle avant que les chiens du quartier répondent',
  'retrouve le propriétaire d’un parapluie noir au motif de ses chaussettes',
  'fait apparaître deux places en loge en aidant le batteur à décharger son fourgon',
  'prédit le score du match en lisant les miettes au fond du panier à pain',
  'te fabrique des boucles d’oreilles de gala avec les petits parasols du cocktail',
  'sait faire le moonwalk sur les pavés de la terrasse en tongs',
  'te refait la finale de 98 avec des pions de dames et un petit pois',
  'rattrape les trois olives qui roulent sur le comptoir avec le même cure-dent',
  'te tricote une écharpe aux couleurs du club pendant la première mi-temps',
  'connaît le prénom du videur et surtout celui de sa grand-mère',
  'sait déchiffrer le prénom brodé sur un vieux maillot même sous une tache de moutarde',
  'fait tenir une pyramide de gobelets sur le capot d’une deux-chevaux',
  'te sauve la mise en faisant passer ta chute pour le début d’une chorégraphie',
  'se rappelle les douze commandes de la table sans même sortir un stylo',
  'gagne la partie de pétanque avec la main qui tient le sandwich',
  'te confectionne une couronne de roi du bal avec les menus du midi',
  'sait découper un gâteau glacé sans catapulter la première part chez les voisins',
  'repère au toucher le bon bouton de la télécommande pour couper les pubs',
  'connaît le couplet que même le chanteur du groupe a oublié',
  'fait sortir le ketchup du flacon sans repeindre le plafond',
  'sait reconnaître une carte truquée au bruit qu’elle fait sur le zinc',
  'te change une ailette de fléchette avant que le compteur reparte',
  'arrive à faire une entrée de star même par la porte des cuisines'
]);
export const quirks = Object.freeze([
  'coupe les spaghettis avec les ciseaux du bureau',
  'répond « présent » dès que son prénom passe dans une chanson',
  'refuse de monter dans une voiture sans connaître le signe astrologique du conducteur',
  'souffle sur les sushis par habitude',
  'garde les films sous plastique pour ne pas gâcher la surprise',
  'envoie des invitations de réunion pour les siestes à deux',
  'range les livres de ses amis par taille pendant les apéros',
  'prend la défense du moustique après chaque piqûre',
  'raconte les ronds-points de son trajet dans l’ordre exact',
  'insiste pour que le chat valide toutes les décisions de couple',
  'demande à voir le ralenti après chaque but au baby-foot',
  'met une alarme pour retourner son dessous de verre toutes les dix minutes',
  'fait payer le vestiaire chez soi',
  'réserve une place en terrasse pour son sac banane',
  'donne une note sur dix à chaque poignée de main',
  'exige un rappel après avoir chanté « Joyeux anniversaire »',
  'applaudit à chaque ouverture du frigo',
  'commente chaque partie de fléchettes comme une finale de patinage artistique',
  'transporte son propre tabouret dans le bus',
  'oblige chaque cacahuète à passer par un péage miniature',
  'envoie un sondage avant de raconter une blague',
  'chante les indications du GPS façon opéra',
  'appelle tous les serveurs « capitaine des mers »',
  'souhaite un bon anniversaire à chaque nouvelle bougie sur la table',
  'a installé une sonnette de vélo sur sa fourchette',
  'dit « en direct du studio » avant chaque message vocal',
  'réclame une minute de silence quand un glaçon fond',
  'promène un poireau en laisse les jours de marché',
  'demande un devis avant chaque tournée de bisous',
  'répond au téléphone avec la musique d’attente de la mairie',
  'conserve ses tickets de caisse dans un album de mariage',
  'fait une ola en solitaire quand le serveur apporte la carte',
  'note ses rêves sur le calendrier partagé du bureau',
  'prend la température des olives avant de les servir',
  'annonce le prix de chaque objet comme dans un téléachat',
  'lance un compte à rebours de dix secondes avant chaque selfie',
  'fait signer des autographes aux gens qui gagnent au ticket à gratter',
  'réserve le micro du karaoké pour lire ses conditions générales',
  'te demande de garder sa place au comptoir pendant ses deux semaines de congés',
  'inscrit son prénom sur les frites les plus longues pour éviter tout litige',
  'fait goûter l’eau du robinet avant de commander la carafe',
  'tient à finir la face B de sa cassette avant de couper le moteur',
  'a mis une photo de son ex au dos de sa carte de fidélité',
  'entame tous les fromages par le milieu',
  'sort un mètre ruban dès que quelqu’un propose de se partager un dessert',
  'imprime les captures d’écran pour te montrer les vidéos',
  'vient au blind test avec une cloche de vache en guise de buzzer',
  'se fait appeler par son classement au bowling',
  'refuse de rendre la monnaie tant que tu n’as pas deviné dans quelle main elle est',
  'laisse des avis en ligne sur les canapés où on lui propose de dormir',
  'met le générique de fin dès que tu dis « je vais rentrer »',
  'choisit ton surnom intime comme mot de passe du Wi-Fi du gîte',
  'fait un discours de remerciement à chaque fois qu’on lui tient la porte',
  'salue les caméras de surveillance avec les deux mains',
  'explique la chute des blagues aux gens qui ont déjà ri',
  'réveille toute la maison pour partager un beau lever de soleil',
  'ramène son oreiller au cinéma et te demande de le tenir pendant les pubs',
  'lance un débat sur le prénom du premier enfant avant même les entrées',
  'fait écouter son podcast de trois heures en voiture sans bouton pause',
  'te met en copie de ses échanges avec le syndic depuis le premier rendez-vous',
  'cache les dernières chips dans une boîte de haricots verts',
  'préfère te montrer les 400 photos de ses vacances dans l’ordre inverse',
  'part en soirée déguisée sans prévenir le reste du groupe',
  'te demande une lettre de motivation pour choisir le film du soir',
  'fait la bise à son reflet en quittant l’ascenseur',
  'troque tes cadeaux de Noël dès le 25 au matin',
  'organise les disputes en trois manches gagnantes',
  'essaie tous les stylos du magasin en écrivant ton numéro de téléphone',
  'ne mange les bonbons que par ordre alphabétique de parfum',
  'met son réveil vingt minutes plus tôt pour te raconter sa nuit',
  'gratte les étiquettes des bouteilles pour en faire des confettis dans ton sac',
  'imite le bruit du modem des années 90 quand tu demandes le code du Wi-Fi',
  'insiste pour compter les points du billard en francs puis en euros',
  'fait circuler un livre d’or à la fin de chaque tournée',
  'te laisse un message sur le répondeur pour te dire de ne pas écouter le précédent',
  'veut faire un tour de table des prénoms à chaque changement de serveur',
  'met une cravate pour passer une commande au drive',
  'exige de tirer au sort qui aura le droit de sentir le bouchon',
  'vient au concert avec une pancarte réclamant le générique de la météo',
  'passe le sèche-cheveux sur sa salade pour économiser l’essoreuse',
  'refuse de trinquer tant que les verres ne sont pas classés par hauteur',
  'garde la dernière part de quiche sous clé dans le coffre de l’hôtel',
  'te fait écouter toutes les sonneries de son premier portable à chaque réveillon',
  'demande au DJ de dédicacer la prochaine chanson à son contrôle technique',
  'note les heures supplémentaires de son poisson rouge quand il nage après minuit',
  'garde son casque de scooter pour avoir de l’écho au karaoké',
  'demande au serveur de dessiner la frontière entre vos deux moitiés de planche',
  'prend un ticket au rayon charcuterie juste pour entendre son numéro',
  'range sa petite monnaie dans un classeur de cartes à collectionner',
  'exige de rejouer le premier rendez-vous pour améliorer son entrée',
  'apporte sa propre piste de rire pour les repas de famille',
  'te donne rendez-vous en indiquant le numéro de page de son agenda de 1998',
  'essaie de tourner la carte des desserts en mode paysage avec deux doigts',
  'arrête la musique à chaque refrain pour traduire les paroles en latin',
  'fait semblant de changer les vitesses sur le tapis roulant du supermarché',
  'demande un reçu pour chaque pièce lancée dans une fontaine',
  'signe les cartes postales avec la date de péremption de son yaourt',
  'attend le dernier slow de la soirée pour te présenter son conseiller bancaire',
  'remplace toutes les photos de famille par des captures de son meilleur score au démineur',
  'réclame un supplément de mousse sur son jus de tomate',
  'demande au serveur de lui laisser la carafe en garde alternée',
  'prononce « pénalty » chaque fois que quelqu’un laisse tomber une frite',
  'apporte son propre triangle au concert au cas où le groupe aurait besoin de renfort',
  'fait semblant de taper un code secret sur ton front pour te dire bonjour',
  'réclame la carte des vins pour choisir la couleur de son prochain canapé',
  'exige qu’on lui lise le classement du blind test avec roulement de tambour',
  'part aux toilettes dès que le terminal de paiement approche de la table',
  'vend des places au premier rang pour sa prochaine dispute au téléphone',
  'passe le bol de chips en annonçant la station suivante comme dans le métro',
  'demande une table pour deux et précise que la deuxième personne reste à trouver',
  'rentre le ventre devant le miroir derrière les bouteilles à chaque commande',
  'te demande de filmer son lancer de fléchettes jusqu’à ce que ça fasse un triple',
  'dit « bonne route » à chaque fléchette avant de la lancer',
  'demande à être payé en points de fidélité pour faire la chenille',
  'fait tourner la boule de billard sous son nez pour choisir son parfum',
  'te présente comme son contact d’urgence au premier rendez-vous',
  'apporte une râpe à fromage au bar pour personnaliser ses chips',
  'impose une photo de classe aux gens qui attendent devant les toilettes',
  'crie « changement de côté » au milieu de chaque slow',
  'sort un carton rouge quand tu trempes ta frite deux fois dans la sauce',
  'demande au groupe de rock de jouer moins fort pour enregistrer son vocal',
  'te fait lever la main pour avoir la parole même quand vous êtes deux',
  'salue les gens de la terrasse depuis la fenêtre du bus en simulant un couronnement',
  'réclame une paille de secours pour le jour où la première partira à la retraite',
  'se fait livrer des fleurs au comptoir et feint la surprise tous les vendredis',
  'fait baptiser chaque nouveau verre en cassant une biscotte dessus',
  'vient au rendez-vous avec une ardoise où figure le prénom des finalistes',
  'déclare ses victoires au baby-foot comme expérience professionnelle',
  'répond « à vos souhaits » chaque fois que la machine à café crache de la vapeur',
  'demande le numéro de suivi quand la planche de charcuterie quitte la cuisine',
  'tient à rencontrer les parents du citron pour savoir s’il est bio',
  'allume sa lampe frontale pour lire les blagues sur les emballages de bonbons',
  'fait jouer sa messagerie vocale au blind test pour voir qui reconnaît sa voix',
  'remet un brassard de capitaine à la personne qui va commander au comptoir',
  'annonce les résultats du loto du village en chuchotant pour éviter les spoilers',
  'se couche sous le billard pour savoir où vont les boules',
  't’offre un double des clés de son antivol de vélo pour officialiser la relation',
  'trempe ses chips dans la mousse de ton cappuccino quand tu regardes ailleurs',
  'dépose un préavis de départ deux heures avant de quitter la soirée',
  'appelle sa mère en visio pour lui demander si tu ressembles à ta photo',
  'n’accepte de jouer aux cartes que si les rois portent une ceinture de sécurité',
  'fait le bruit de la marche arrière pour reculer son tabouret',
  'part en tournée d’adieux dans les autres bars à chaque changement de quartier',
  'demande une loge individuelle pour son étui à fléchettes',
  'compte les bulles de ton verre pour vérifier que vous avez eu la même dose',
  'fouille le bol de cacahuètes à la recherche de celle qui ressemble à son oncle',
  'te présente ses excuses sur un panneau publicitaire à l’entrée du village',
  'donne le coup d’envoi du brunch en cassant un œuf sur ton front',
  'te demande de faire le vent dans ses cheveux pour la photo de profil',
  'insiste pour bénir le grille-pain avant chaque croque-monsieur'
]);

function sample(items){
  const pool=items.slice();
  return Array.from({length:5},()=>pool.splice(randomInt(pool.length),1)[0]);
}

export function redFlag(players,{clock=Date.now}={}){
  if(!Array.isArray(players)||players.length<3||players.length>10)
    throw Error('Table invalide');
  const ids=Array.from(players,p=>p?.uid);
  if(ids.some(id=>typeof id!=='string'||!id.trim())||new Set(ids).size!==ids.length)
    throw Error('Joueurs invalides');
  const positives=sample(talents), negatives=sample(quirks);
  const portraits=positives.map((p,i)=>'Cette personne '+p+', mais '+negatives[i]+'.');
  const voters=new Map(), results=[];
  const stats=new Map(ids.map(id=>[id,{agreed:0,eligible:0}]));
  let round=1, phase='vote', flags=0, deadline=now()+30000;
  function now(){
    const t=clock();
    if(!Number.isSafeInteger(t))throw Error('Horloge invalide');
    return t;
  }
  function finish(t){
    // Keep ballots only until the verdict, never in the recap.
    const ok=voters.size>=3;
    const pass=voters.size-flags;
    const verdict=!ok?'sans verdict':flags===pass?'partagés':flags>pass?'red flag':'ça passe';
    results.push({round,portrait:portraits[round-1],verdict,...(ok?{totals:[pass,flags]}:{})});
    if(ok&&flags!==pass){
      const majority=Number(flags>pass);
      for(const [id,index] of voters){
        const personal=stats.get(id);
        personal.eligible++;
        if(index===majority)personal.agreed++;
      }
    }
    voters.clear();
    flags=0;
    phase=round===5?'fin':'verdict';
    deadline=phase==='fin'?null:t+8000;
  }
  function advance(t){
    round++;
    phase='vote';
    deadline=t+30000;
  }
  function expire(t){
    if(deadline===null||t<deadline)return;
    if(phase==='vote')finish(t);
    else advance(t);
  }
  function display(){
    const view={round,phase,deadline,portrait:portraits[round-1]};
    if(phase==='vote')return {...view,options:['Ça passe','Red flag'],received:voters.size};
    if(phase==='fin')view.results=structuredClone(results);
    return {...view,result:structuredClone(results.at(-1))};
  }
  function phone(uid){
    if(!ids.includes(uid))throw Error('Joueur inconnu');
    const view=display();
    if(phase==='vote')view.sent=voters.has(uid);
    if(phase==='fin')view.personalResult={...stats.get(uid)};
    if(phase==='verdict')view.canAdvance=ids[0]===uid;
    return view;
  }
  function act(uid,request){
    if(!ids.includes(uid))throw Error('Joueur inconnu');
    const t=now();
    expire(t);
    if(request?.round!==round)throw Error('Manche expirée');
    if(phase==='vote'&&request.type==='vote'){
      if(voters.has(uid)||![0,1].includes(request.index))throw Error('Vote refusé');
      flags+=request.index;
      voters.set(uid,request.index);
      if(voters.size===ids.length)finish(t);
    }else if(phase==='verdict'&&request.type==='suite'&&uid===ids[0]){
      advance(t);
    }else throw Error('Commande refusée');
    return phone(uid);
  }
  return {act,phone,display,tick:()=>expire(now())};
}
