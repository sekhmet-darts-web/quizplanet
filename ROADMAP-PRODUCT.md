# QuizPlanet — feuille de route produit

Priorités : libre-service sécurisé indépendant de l'animateur ; 1 000 questions actives à vérifier intégralement (100 par catégorie) ; rotation adaptative tous les 15 jours (50 % maximum par catégorie et niveau, questions jouées uniquement) ; équipes ; barème de rapidité facultatif ; autres jeux ; soirées automatiques ; lots numériques ; championnats locaux puis interbars.

Idées à étudier : chronologie, bingo musical, géolocalisation, petit bac, Simon, duel, logos ; vote pour le prochain jeu ; QR permanent ; annonces TV personnalisées ; bons uniques validés au comptoir.

Contraintes : droits musicaux et visuels, sécurité des scores et des lots, contrôle des questions, quotas Firebase. Tarifs et répartition gratuit/payant non validés. Les propositions ne constituent pas des fonctionnalités implémentées.

## Orientation du 15 décembre 2026

Le volume initial du quiz est plafonné pour donner la priorité aux jeux d’ambiance. Tous les jeux doivent fonctionner sur téléphone pour plusieurs groupes indépendants, avec diffusion TV facultative. Les choix réels des groupes guideront les propositions d’évolution du catalogue et de la fréquence de rotation. Voir [la politique de la banque](QUESTION-BANK.md).

## Chantiers coordonnés

- Quiz. Compléter les rubriques selon le planificateur et vérifier les fiches existantes. Conserver les identifiants historiques.
- Jeux d’ambiance. Priorité aux Infiltrés du Comptoir, puis aux prototypes originaux de Complètement à côté, Le Grand Bluff, Qui de nous ?, Le Dilemme et Red Flag.
- Plateforme. Salles indépendantes sur téléphone, entrée par code ou lien, reconnexion et affichage public facultatif. Ne jamais exposer les cartes privées sur la TV. Vérifier deux groupes simultanés avant toute mise en service.

### Les Infiltrés du Comptoir

Le module serveur `server/comptoir.mjs` distribue les cartes et orchestre les indices oraux jusqu’au verdict du vote secret. Les Piliers de bar partagent un mot, les Clients bourrés reçoivent un autre mot proche et l’Inconnu du comptoir improvise sans mot. Les détenteurs d’un mot ignorent leur camp. Le joueur peut terminer son tour avant la fin des 30 secondes. Options de 15, 30, 45, 60 secondes ou temps libre, sans bonus de vitesse.

Hypothèses du prototype à éprouver en jeu : au moins quatre participants, un Inconnu, un Client bourré par défaut et nombre de Clients bourrés configurable. Le serveur choisit les mots et identifie chaque joueur. Seules les vues publicRound et playerRound doivent être transmises. Le module reste indépendant du quiz.

Le menu mobile dédié est raccordé au routeur HTTPS en environnement de test. La TV reste facultative.

## Accès par établissement — décision du 15 décembre 2026

Un QR permanent par bar ouvre directement le catalogue mobile à l’adresse HTTPS /bar/{identifiant}. Les groupes choisissent leur jeu puis créent ou rejoignent une salle. La télévision est facultative. Le QR et le code de salle seuls ne donnent aucun droit de jeu.

- Partout, selon les droits habituels du compte, consulter le menu, son profil, ses statistiques, les classements, les animations, les établissements partenaires et ses récompenses.
- Sur place uniquement, créer, rejoindre, démarrer et jouer, consulter l’état en direct et utiliser ses récompenses. Chaque téléphone doit justifier sa présence, y compris via un lien d’invitation.
- Accepter le réseau du bar reconnu côté serveur ou une géolocalisation ponctuelle avec accord du joueur. Essayer le réseau en premier. Hors zone ou si la position est trop imprécise, proposer le Wi-Fi. Renouveler à expiration sans interrompre les autres tables. Ne pas conserver les positions des joueurs.

Le module isolé server/venue-access.mjs prépare les liens et contrôle la présence. À raccorder au menu et à toutes les routes concernées avec sessions authentifiées. Le serveur doit établir lui-même l’adresse réseau, demander une position récente et limiter les tentatives de réutilisation. Une adresse de sortie partagée ou une position falsifiée peut tromper ces signaux. Tester en salle et en terrasse avant activation. Configurer URL, réseau, zone et durée sur place. Les données des tests sont fictives.

## Exception personnelle — salles sur invitation du propriétaire

Le propriétaire de la plateforme peut créer une partie depuis n’importe où. Ses invités rejoignent cette seule salle sans contrôle de présence via le QR de la partie, le lien ou le code à six chiffres, tant que le salon est ouvert. L’identité de l’hôte est vérifiée côté serveur. Un compte client ou un autre responsable de bar ne bénéficie pas de cette exception. Les récompenses restent utilisables uniquement sur place. Ne pas publier les invitations dans le catalogue. Le code est partageable et ne garantit pas l’identité de la personne invitée.

Prototype quiz uniquement. Le contrôleur accepte une politique serveur et un résultat de présence fourni par le serveur. Le mode isolé de démonstration QP_INVITE_DEMO=1 exige Firebase, le seul UID propriétaire dans QP_OWNER_UID et une origine HTTPS de confiance dans QP_PUBLIC_ORIGIN. Le QR local accepte un lien de 78 octets maximum. Ne jamais transmettre un jeton de compte dans le lien. Le mode invitation isolé ne dispose pas de vérification de présence et refuse donc les créations ordinaires. Laisser ce mode désactivé sur le service habituel.

Avant utilisation réelle, raccorder les sessions authentifiées des téléphones et la présence pour les salles ordinaires, limiter les essais de code, traiter les invitations périmées et tester sur deux réseaux. Étendre cette politique à chaque jeu en conservant les contrôles d’appartenance et de phase. Aucun compte ni droit Firebase modifié.

## Prototype du Comptoir — scrutin et salles

Le service serveur comptoir-rooms.mjs gère des manches successives par salle avec un stockage dédié et un code à six chiffres. Le serveur injecte les identités authentifiées, la présence et la paire de mots. Les invités du propriétaire peuvent jouer à distance dans sa salle uniquement. Les vues des téléphones et de la TV sont séparées.

Règles provisoires du vote : une voix par joueur, sans vote pour soi, jusqu’à réception de tous les bulletins ou après 30 secondes par scrutin. Le champ voteDeadline indique l’échéance, même si les indices sont libres. Les absents s’abstiennent. Si la moitié ou moins des joueurs ont voté, la manche se termine sans élimination ni publication des totaux (noQuorum). Sinon, les bulletins reçus déterminent le résultat. En cas d’égalité, tous votent de nouveau parmi les premiers ex æquo. Une deuxième égalité clôt la manche sans élimination. Seuls les totaux et le rôle de la personne éliminée sont annoncés. Le détail des votes est retiré de l’état de la manche au dépouillement.

À raccorder au serveur HTTP et à la validation de présence. Prévoir un routage des codes et QR entre jeux, et la validation réelle sur deux réseaux. Les simulations en mémoire ne valident pas ces points.

### Fin de partie du Comptoir — règles provisoires du prototype

Après huit secondes de verdict, le serveur relance les indices entre les survivants avec les mêmes cartes et un premier orateur différent dans la liste restante. Les éliminés deviennent spectateurs. Les commandes indiquent le numéro de manche pour éviter de rejouer un ancien vote ou indice.

Les Piliers gagnent si tous les intrus sont sortis. Si l’Inconnu atteint les deux dernières places, il gagne. Sinon, un Client bourré encore en jeu à deux gagne pour son camp. Deux manches consécutives sans élimination donnent un match nul. Le résultat final montre les rôles et mots de tous, sans identifiant de compte ni choix de vote individuels. Ces règles sont testées en mémoire et restent à éprouver en partie réelle.

### Accès HTTP au Comptoir en environnement de test

Le gestionnaire isolé `comptoirHttp` de `server/comptoir-http.mjs` accepte POST /api/comptoir en JSON avec un jeton Firebase Bearer. Il faut fournir au serveur adminAuth, access, un stockage dédié et les adresses wifiIPs de l’établissement. Le choix externe des mots via choosePair est facultatif. Utiliser uniquement en connexion directe, jamais avec une adresse de proxy autorisée. Aucune route TV ni géolocalisation exposée. Ne pas activer en production avant les essais sur deux réseaux, la configuration HTTPS et la gestion du cycle de vie des salles.

Le téléphone envoie type=create avec name et reçoit code et state. Pour join, fournir code et name. Les autres commandes prennent code et renvoient la vue personnelle. Utiliser start avec seconds et tipsy facultatifs, liveState pour la reprise et les échéances, clue avec roundNumber et turn, vote avec roundNumber, ballot et target. Après un refus de commande, relire la vue personnelle. Limites en mémoire de 180 requêtes et 10 tentatives de jonction par minute et par compte. Les tests utilisent un serveur HTTP local et une identité simulée. Aucun branchement au service déployé.

### Durée des invitations du Comptoir

Le salon d’attente expire quinze minutes après sa création, y compris pour le propriétaire. Le téléphone reçoit expiresAt en millisecondes Unix. Une arrivée ou une reconnexion ne prolonge pas le code. Une partie démarrée échappe à cette limite. Le résultat reste accessible aux membres pendant 24 heures après la fin.

Le stockage dédié est nettoyé à la création et à la consultation d’une salle expirée. Il ne s’agit pas d’une purge en arrière-plan. Pour les anciens salons sans date, la restauration reprend la dernière création enregistrée pour l’hôte si elle existe. Sans aucune date fiable, l’accès est refusé et le salon doit être examiné avant migration. Les parties en cours abandonnées restent à traiter.

### Interface mobile du Comptoir en test isolé

La page `comptoir.html` charge `js/comptoir-mobile.mjs`. Avant ce chargement, le menu authentifié doit fournir `window.comptoirToken`, une fonction asynchrone renvoyant le jeton Firebase actuel. Servir la page et POST /api/comptoir sur la même origine HTTPS. Sans fournisseur de jeton, la page reste inactive. Le fragment #123456 préremplit uniquement le code.

Le parcours comprend le salon, le choix du temps par l’hôte, la carte masquée automatiquement après 4,5 secondes ou au passage en arrière-plan, les indices, le vote privé, le départage, le spectateur et le résultat. Seul le code est écrit dans sessionStorage. Le test Node simule le DOM et quatre identités sur HTTP local. Il reste à raccorder le menu connecté et à contrôler le rendu sur de vrais téléphones avant ouverture.

### Invitation du propriétaire sur téléphone

Configurer publicOrigin sur le gestionnaire HTTP du Comptoir avec l’origine HTTPS de confiance, sans chemin. Le lien complet doit tenir dans 78 octets. Sans configuration, seule la saisie manuelle du code est proposée. La commande invite génère le QR localement pour le propriétaire dans son salon ouvert. Le lien /comptoir.html#123456 ne contient aucun jeton. Il préremplit la table même si une autre partie est mémorisée, sans inscription automatique. Toute personne à qui le code est transmis peut demander à rejoindre cette salle privée avant démarrage ou expiration.

Le test HTTP couvre les droits et la durée. Le test mobile simule le navigateur. Le menu authentifié et les essais de lecture sur appareil restent à faire.

### Mots des Infiltrés

Sans fonction choosePair injectée, le serveur utilise les 50 paires de comptoir, cuisine, musique, jeux et nostalgie de server/comptoir-words.mjs. Les 100 termes restent côté serveur jusqu’à la distribution des cartes. Les tables d’une même instance partagent un tirage mélangé sans remise. Seul un démarrage enregistré consomme la paire. La dernière paire ne revient pas en tête du cycle suivant. La progression du paquet est en mémoire et repart à zéro au redémarrage. La rotation des questions de quiz reste indépendante.

Ces associations sont des propositions éditoriales à éprouver en groupe. Le serveur doit conserver les modules privés hors des fichiers servis au navigateur.

### Reprise du Comptoir après une erreur de connexion

Dès qu’une requête échoue dans une table ouverte, le téléphone retire la carte, le QR, le code affiché et les commandes de jeu. Il conserve le code de reprise dans l’onglet. La reprise automatique demande uniquement la vue personnelle après quatre secondes ou une minute en cas de limitation. Elle ne renvoie ni vote ni indice. Si le serveur refuse la lecture de la table, le joueur peut réessayer manuellement ou changer de table. Six scénarios de panne ou de refus sont couverts par simulation du navigateur.

### Jeux d’ambiance en parallèle — 15 décembre 2026

Deux prototypes serveur indépendants avancent en parallèle du Comptoir. Règles à éprouver en groupe, sans bonus de vitesse.

- Complètement à côté (server/a-cote.mjs). De trois à dix joueurs, cinq manches. Chacun complète la phrase avec une des cinq cartes de sa main. Le serveur mélange les réponses avant le vote secret. Une voix par personne, sans vote pour soi. Un point par voix reçue. Les ex æquo partagent la victoire. Seul l’hôte peut avancer avant la fin du verdict. Paquet original de 75 situations et 180 répliques.
- Le Grand Bluff (server/grand-bluff.mjs). À partir de trois joueurs. Le narrateur saisit une anecdote de 280 caractères maximum et indique en privé si elle est vraie. Les autres devinent. Une bonne réponse rapporte un point, chaque personne trompée rapporte un point au narrateur. Seul le résultat collectif est public.

### Salles communes aux deux jeux — prototype du 15 décembre

Le Grand Bluff fait passer chaque joueur au rôle de narrateur une fois. Le score cumulé reste personnel et les gagnants sont annoncés au terme du dernier récit. L’hôte avance après chaque révélation. Les absences sont traitées par les délais décrits ci-dessous.

Complètement à côté accorde au maximum deux minutes au choix puis deux minutes au vote. La dernière carte ouvre aussitôt le vote et le dernier bulletin déclenche le verdict. Il faut trois cartes et au moins deux votes pour attribuer des points. La manche est annulée si le seuil manque. Après huit secondes de verdict, une consultation suffit à lancer la manche suivante même sans l’hôte. Ces délais et seuils sont provisoires.

Le module server/party-http.mjs expose un gestionnaire isolé POST /api/party. Le serveur injecte adminAuth, access et wifiIPs, en connexion directe, sans adresse de proxy autorisée. Une instance par établissement. Envoyer un jeton Firebase Bearer et du JSON. Le serveur détermine l’identité et le réseau. Seules les tables du propriétaire autorisent les invitations à distance.

- create avec kind (a-cote ou grand-bluff) et name renvoie code et state. Les autres commandes prennent code et renvoient la vue personnelle.
- join avec name, start pour l’hôte, liveState pour la reprise avec le même compte. De 3 à 10 participants. Les codes sont communs à ces deux jeux uniquement.
- Ajouter round pour chaque action de jeu. Pour les cartes, choix puis vote avec index à partir de zéro. Pour le bluff, story avec story et trueStory booléen, puis vote avec guess booléen. La commande suite passe au tour suivant après le verdict.
- Afficher les textes des joueurs comme texte brut. Ne jamais transmettre les données internes à la TV.

Les salles sont en mémoire et disparaissent au redémarrage. Le prototype limite le salon à 15 minutes, une partie sans consultation à deux heures et le résultat à 24 heures. Le nettoyage intervient à la création ou à la consultation, sans tâche de fond. Les tests HTTP utilisent des identités simulées. Restent les écrans mobiles, le menu connecté, le QR, le raccordement au serveur réel et les essais sur deux réseaux.

### Cinq jeux sur le même écran d’accueil mobile — prototype du 15 décembre

Le service de salles accepte désormais cinq jeux. La page ambiance.html utilise js/ambiance.mjs et js/ambiance-nouveaux.mjs pour créer, rejoindre ou reprendre une table par code. La session Firebase du menu est restaurée sur la même origine HTTPS. Le fournisseur window.comptoirToken reste accepté pour une intégration existante. Le Comptoir conserve sa propre page.

- Qui de nous ? propose 30 questions bienveillantes. Chacun désigne une autre personne. Une voix reçue rapporte un point.
- Le Dilemme propose 30 choix impossibles. Un point récompense un pronostic correct sur la majorité. Une égalité ne rapporte rien.
- Red Flag combine 26 qualités et 26 travers fictifs. La table rend un verdict collectif sans classement individuel.

Ces trois propositions se jouent en cinq manches avec 30 secondes pour voter et huit secondes de verdict. En dessous de trois bulletins, les totaux restent masqués. Les tests simulent les commandes mobiles et les échanges HTTP. Restent l’authentification réelle du menu, les essais de rendu et deux réseaux distincts. Aucune mise en ligne effectuée dans ce lot.

### Menu dédié des six jeux — 15 décembre 2026

Le serveur HTTPS autonome sert le menu à la racine et sous /bar/{identifiant}. Le quiz classique garde son accueil et son hébergement existants. La page bar.html seule sur un hébergement statique ne suffit pas. Le menu dirige vers le Comptoir ou présélectionne un des cinq autres jeux d’ambiance. Une seule table active créée par hôte pour les cinq jeux. Des groupes différents peuvent jouer simultanément. Salles en mémoire, perdues au redémarrage.

La connexion Firebase anonyme commence à l’ouverture du jeu. Le propriétaire doit se connecter par e-mail depuis le menu avant de créer sa table. La session reste dans l’onglet. Revenir au menu dans le même onglet pour se déconnecter. Le serveur vérifie le jeton et le droit d’accès à chaque action. La présence utilise uniquement le réseau reconnu. Une invitation du propriétaire permet de rejoindre sa table par code à distance. Le QR de partie est disponible pour les six jeux d’ambiance.

Lancement réservé à un environnement configuré avec Firebase Admin et ses identifiants par défaut côté serveur, via node server/bar-start.mjs. Fournir BAR_OWNER_UID, BAR_VENUE_ID, BAR_PUBLIC_ORIGIN (origine HTTPS), BAR_TLS_KEY et BAR_TLS_CERT (chemins privés), FIREBASE_WEB_API_KEY et FIREBASE_WEB_APP_ID. PORT vaut 8443 par défaut. BAR_WIFI_IPS contient les adresses de sortie du lieu séparées par une virgule. Sans adresse, seules les créations du propriétaire sont autorisées. Connexion directe obligatoire, ne jamais autoriser une adresse de proxy partagé. Ne pas déposer de secrets dans le projet.

Essais locaux avec identités et réseaux simulés. Validation Firebase réelle, deux réseaux physiques, test téléphone, TV et mise en service restent à effectuer.

### Six jeux • deuxième lot du 15 décembre

- Complètement à côté offre 50 situations et 132 répliques. Le téléphone montre la phrase complète avant confirmation.
- Le Grand Bluff propose 30 idées privées et affiche le nombre de caractères du récit.
- Qui de nous ? compte 45 questions et met en avant les premiers de chaque manche, égalités comprises.
- Le Dilemme compte 45 duels. La préférence reste modifiable jusqu’au pronostic qui envoie les deux choix ensemble.
- Red Flag associe 36 qualités à 36 travers. Les cinq verdicts sont récapitulés à la fin.
- Les Infiltrés du Comptoir dispose de 80 paires, d’une aide sur les rôles et d’indications sur l’ordre de parole. Les indices restent à 30 secondes par défaut, sans bonus de vitesse.

Les 115 ajouts sont propres aux jeux d’ambiance et exclus des compteurs du quiz. Les combinaisons sont théoriques. Les parcours simulés restent à confronter à un essai en salle.

### Identité du lieu et choix du jeu

Le titre et la flèche ouvrent le résumé sans connexion au jeu. Le bouton Jouer ouvre ensuite la page choisie. Le menu et les deux pages de jeu utilisent venue.css. Le thème par défaut de Sekhmet Rochefort associe bleu nuit, or, turquoise et disque solaire ailé.

Pour préparer un autre établissement, exécuter `node server/theme-preview.mjs > apercu.html` dans une copie locale du projet et ouvrir le fichier dans le navigateur. Les réglages restent locaux. Copier le JSON validé dans la variable BAR_THEME_JSON de l’instance concernée, puis redémarrer cette instance en dehors des parties car les salles sont en mémoire. Le nom et la ville sont du texte, les quatre couleurs sont contrôlées et le motif égyptien peut être désactivé. L’éditeur ne fait pas partie des pages servies aux joueurs et ne change aucun droit.

### Invitations privées et bilan Red Flag du 15 décembre

Pour les cinq jeux de la page ambiance.html, le propriétaire peut afficher puis masquer son QR et sélectionner le lien dans le salon. L’API vérifie à nouveau son identité et le statut du salon pour la commande invite. La génération est locale et à la demande. Les mises à jour régulières ne transmettent aucune image. Le lien HTTPS utilise un code à six chiffres dans le fragment. Le téléphone le retire de l’adresse et préremplit le formulaire. L’invité confirme son pseudo avant de rejoindre la table. Le lien est transférable, à réserver aux personnes invitées.

Le service doit être accessible à son origine publique configurée, sans réécriture du nom d’hôte. Sans origine, le code reste utilisable. Les essais locaux couvrent le parcours mobile simulé et des décodages logiciels sur des liens fictifs. Essai sur deux réseaux avec appareils physiques et authentification réelle à réaliser avant mise en service.

Le bilan Red Flag compare les proportions de votes pour distinguer les portraits qui divisent le plus et ceux qui font consensus. Les manches sans quorum sont ignorées et les ex æquo signalés.

### Affichette et fins de manche — 15 décembre

Sur le serveur du bar, ouvrir `/bar/{identifiant}/qr` puis imprimer depuis le navigateur. Le QR permanent encode uniquement l’adresse publique du menu issue de BAR_PUBLIC_ORIGIN et BAR_VENUE_ID. Il ne contient ni jeton ni invitation de partie. Le nom et la ville suivent les réglages du lieu. Sans origine configurée ou au-delà de 78 octets, la génération est indisponible et le menu reste accessible. Avant impression en série, vérifier l’adresse déployée et le scan sur place.

Le Grand Bluff accorde provisoirement deux minutes au narrateur et 45 secondes aux votants. Un récit absent ou un scrutin incomplet annule la manche sans points ni divulgation du secret. L’hôte peut avancer après le verdict. Au bout de 12 secondes la consultation suivante le fait automatiquement. Les manches annulées sont exclues des statistiques individuelles.

À la fin de Complètement à côté, les joueurs peuvent déplier les répliques ayant reçu le plus de voix en une manche valide. Le classement cumulé reste séparé.

### 16 décembre 2026 — Salons et résultats sur téléphone

- Dans Complètement à côté, Le Grand Bluff, Qui de nous ?, Le Dilemme et Red Flag, un invité peut quitter le salon avant le lancement et libérer son pseudo. L’hôte peut fermer la table après confirmation et en recréer une dans les limites existantes. L’ancien code et son QR ne permettent plus de rejoindre la table. Les membres voient la fermeture au prochain rafraîchissement avant expiration.
- Qui de nous ? et Le Dilemme affichent le récapitulatif collectif des cinq manches en fin de partie, sans associer un vote à son auteur.
- Contrôles locaux par API HTTP et téléphones simulés. Le test TV physique reste reporté.

### 16 décembre 2026 — Invitations du Comptoir et nouvelles cartes

Les six jeux d’ambiance permettent désormais de quitter ou de fermer le salon avant le lancement. Au Comptoir, seul l’hôte peut confirmer la fermeture. Le code et le QR cessent de donner accès à la table. Les membres voient la fermeture au prochain rafraîchissement jusqu’à l’expiration initiale du salon. Le délai entre deux créations reste de 30 secondes. Une fois la partie lancée, ces actions sont indisponibles.

Complètement à côté propose 65 situations et 160 répliques, Le Grand Bluff propose 50 inspirations privées. Les 63 ajouts du lot aa92c18 sont exclus du compteur du quiz.

### 16 décembre 2026 — Retrouver ma table

Le menu propose un raccourci par jeu d’ambiance mémorisé dans l’onglet connecté. Chaque lien ouvre le jeu sans inscrire le code dans l’adresse. Le serveur vérifie alors les droits et la validité de la table. Le menu ne sonde aucune salle. Une table expirée peut donc rester proposée jusqu’au retour à l’accueil du jeu après un refus. La déconnexion retire les raccourcis.

Le lot b08f996 porte Qui de nous ? à 65 questions, Le Dilemme à 65 duels et Red Flag à 50 qualités et 50 travers. Les 2 500 associations possibles de Red Flag ne sont pas des questions ajoutées au quiz.

### 16 décembre 2026 — Récits, répliques et invitations

Dans Le Grand Bluff, le narrateur peut feuilleter trois idées privées sans perdre le texte en cours. Les idées restent identiques après reconnexion, le brouillon reste seulement dans le champ de saisie. Dans Complètement à côté, chaque joueur peut déplier ses répliques en fin de partie, y compris celles sans voix. Les manches annulées sont exclues. Ces deux éléments sont absents de la vue commune (15943f1).

Pour les six jeux d’ambiance, le propriétaire peut ouvrir son QR privé puis toucher « Copier le lien ». Si le navigateur refuse l’écriture dans le presse-papiers, le champ est sélectionné pour copie manuelle. Le lien est transférable. Masquer le QR ne révoque pas une invitation déjà copiée. Pour invalider le lien avant de jouer, fermer la table.

### 16 décembre 2026 — Pseudos et bilans individuels

Dans les six salons, chaque membre peut modifier son propre pseudo avant le lancement. Le serveur vérifie la présence ou l’invitation, refuse un nom déjà pris et conserve la place, le rôle et la date d’expiration du salon. Le pseudo est figé au démarrage.

Sur téléphone uniquement, Le Dilemme affiche les bons pronostics sur les manches évaluables. Red Flag affiche la fréquence des accords avec la majorité, sans classement. Les égalités, absences et manches sans quorum sont exclues de ces comparaisons. Les bilans individuels ne figurent pas dans la vue commune (fb70ef3).

### 16 décembre 2026 — Suggestions de jeux et souvenirs de partie

Le menu propose une fiche au hasard selon la taille de la table. À trois, cinq jeux sont possibles. De quatre à dix, les six sont proposés. Au-delà, le menu suggère le Comptoir ou de se répartir en plusieurs groupes. Le moteur du Comptoir ne fixe pas de plafond explicite. Les grandes tables restent à tester sur place. Les suggestions ne se répètent pas avant épuisement des fiches compatibles. Changer de tranche relance le tirage. Aucune suggestion ne crée de salle ni ne constitue une mesure d’usage.

Sur téléphone, Le Grand Bluff permet de relire les récits dévoilés après un scrutin complet. Qui de nous ? regroupe les questions où le joueur arrive en tête, égalités comprises. Les deux bilans excluent les manches annulées et restent absents de la vue commune (c397057).

### 16 décembre 2026 — Verrouillage des inscriptions avant le départ

Dans Complètement à côté, Le Grand Bluff, Qui de nous ?, Le Dilemme et Red Flag, seul l’hôte peut verrouiller et rouvrir les inscriptions avant le lancement. Le serveur bloque les nouveaux arrivants, même avec le code ou un ancien lien. Les membres gardent leur accès et peuvent quitter la table. Après un départ volontaire, il faut attendre la réouverture pour se réinscrire. Le QR privé est masqué pendant le verrouillage. La réouverture conserve le code et rend les liens précédents de nouveau utilisables. Le délai initial reste inchangé.

Tests HTTP locaux avec identité simulée et deux salles, ainsi que tests des commandes mobiles. Le Comptoir conserve son fonctionnement propre.

### 16 décembre 2026 — Inscriptions au Comptoir

Les six jeux d’ambiance permettent désormais à l’hôte de suspendre et rouvrir les inscriptions. Au Comptoir, la fermeture masque aussi le QR déjà affiché et conserve la date limite initiale. Un joueur inscrit peut revenir, mais après un départ volontaire il doit attendre la réouverture. Le code reste identique. Les tests simulent quatre téléphones et deux tables indépendantes. Les indices restent à 30 secondes par défaut, sans bonus de vitesse.

### 17 décembre 2026 — Essai privé sur un téléphone partagé

Depuis la racine du dépôt, générer une copie pour le propriétaire avec Node.

```sh
node --input-type=module -e "import {tablePage} from './tools/table.mjs'; process.stdout.write(tablePage())" > Sekhmet-Jeux.html
```

Ouvrir cette copie localement et faire tourner l’appareil. Ne pas publier le fichier ni le transmettre aux clients. Les contenus et corrigés sont inclus. La confidentialité repose sur le passage du téléphone. Aucun compte, stockage des scores, accès aux salles ou relevé de fréquentation. Aucun changement des contrôles d’accès du service connecté.

Le quiz se joue en équipe avec dix tirages sur un extrait vérifié. Au Comptoir, une seule manche avec une liste spécifique à la démo, 30 secondes par indice et un vote final. Complètement à côté distribue trois choix par tour. Les commandes ont été simulées sur quatre et dix places. Les essais physiques restent à faire.

## 19 décembre 2026 — entrée du quiz classique depuis le menu

La variable facultative `BAR_QUIZ_PLAYER_URL` du serveur du bar reçoit l’adresse HTTPS publique et vérifiée de la page joueur `play.html` du quiz classique du Sekhmet, hébergée séparément. Utiliser uniquement ce réglage pour le lieu correspondant à cette instance du quiz. Sans adresse, le menu conserve ses six jeux d’ambiance. Une adresse configurée incorrectement bloque le démarrage.

La septième fiche propose de rejoindre le quiz animé. Le joueur saisit le code sur la page du quiz. Aucun code de table, identifiant ni jeton du menu n’est ajouté au lien. Les suggestions et la reprise de tables restent propres aux jeux d’ambiance. Le lien ne fournit ni création autonome de quiz ni contrôle de présence supplémentaire sur le site classique.

Essai local avec une adresse fictive sur les trois routes du menu. Avant mise en service, vérifier la destination et ses contrôles d’accès, puis rejoindre une partie depuis deux téléphones pendant qu’une table d’ambiance joue en parallèle.
