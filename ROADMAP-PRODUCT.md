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

Le module serveur `server/comptoir.mjs` distribue les cartes et orchestre les indices oraux jusqu'à l'entrée en phase de vote. Les Piliers de bar partagent un mot, les Clients bourrés reçoivent un autre mot proche et l’Inconnu du comptoir improvise sans mot. Les détenteurs d’un mot ignorent leur camp. Le joueur peut terminer son tour avant la fin des 30 secondes. Options de 15, 30, 45, 60 secondes ou temps libre, sans bonus de vitesse.

Hypothèses du prototype à éprouver en jeu : au moins quatre participants, un Inconnu, un Client bourré par défaut et nombre de Clients bourrés configurable. Le serveur choisit les mots et identifie chaque joueur. Seules les vues publicRound et playerRound doivent être transmises. Le module reste indépendant du quiz.

À réaliser : vote privé et résolution des égalités, fin de partie et révélation, intégration aux salles, écrans mobiles, essais de reconnexion et isolation entre tables. La TV reste facultative.

## Accès par établissement — décision du 15 décembre 2026

Un QR permanent par bar ouvre directement le catalogue mobile à l’adresse HTTPS /bar/{identifiant}. Les groupes choisissent leur jeu puis créent ou rejoignent une salle. La télévision est facultative. Le QR et le code de salle seuls ne donnent aucun droit de jeu.

- Partout, selon les droits habituels du compte, consulter le menu, son profil, ses statistiques, les classements, les animations, les établissements partenaires et ses récompenses.
- Sur place uniquement, créer, rejoindre, démarrer et jouer, consulter l’état en direct et utiliser ses récompenses. Chaque téléphone doit justifier sa présence, y compris via un lien d’invitation.
- Accepter le réseau du bar reconnu côté serveur ou une géolocalisation ponctuelle avec accord du joueur. Essayer le réseau en premier. Hors zone ou si la position est trop imprécise, proposer le Wi-Fi. Renouveler à expiration sans interrompre les autres tables. Ne pas conserver les positions des joueurs.

Le module isolé server/venue-access.mjs prépare les liens et contrôle la présence. À raccorder au menu et à toutes les routes concernées avec sessions authentifiées. Le serveur doit établir lui-même l’adresse réseau, demander une position récente et limiter les tentatives de réutilisation. Une adresse de sortie partagée ou une position falsifiée peut tromper ces signaux. Tester en salle et en terrasse avant activation. Configurer URL, réseau, zone et durée sur place. Les données des tests sont fictives.
