# Banque de questions — QuizPlanet

Le quiz initial est limité à 1 000 questions actives dans dix catégories de 100 questions chacune. Rotation adaptative tous les 15 jours, plafonnée à 50 % par catégorie et niveau interne, uniquement parmi les questions jouées.

## Compatibilité
Les indices historiques sont des identifiants persistants : ne jamais réordonner ni supprimer les entrées existantes. Ajouter les nouvelles questions en fin de banque. Conserver les anciennes versions des modules. Les parties existantes conservent leur ordre et leurs valeurs de points.

## Historique — proposition mensuelle remplacée le 13 décembre 2026
Séparer les identifiants actifs du catalogue complet. Chaque mois, sélectionner 20 nouvelles questions validées par niveau et catégorie, retirer autant d'identifiants actifs, archiver sans supprimer. Refuser une rotation si le stock validé est insuffisant. Ne pas réintroduire une question avant six mois. La publication doit être atomique et vérifiée avant déploiement.

## Qualité
Chaque nouvelle question doit avoir quatre choix distincts, une réponse unique, un niveau, une explication, une source pertinente et une date de vérification. La difficulté est une estimation à affiner avec les statistiques anonymisées de réponses. Pas de publication automatique de contenu non vérifié.

## État
V0.2.15 : catalogue versionné et barème enregistré par partie. Rotation et validation automatisées non implémentées. Stock cible non atteint.

## Historique — ancienne priorité mensuelle (cadence et quotas remplacés)
Dans chaque catégorie et niveau, retirer en priorité les 20 questions actives les plus affichées pendant le mois civil précédent (50 % du stock cible). Compter une apparition par partie et question effectivement lancée, jamais par joueur, rechargement ou question seulement sélectionnée. Dédupliquer par identifiant de partie et de question. En cas d'égalité, privilégier les questions actives depuis le plus longtemps, puis l'identifiant stable. Conserver les questions peu jouées. Les statistiques globales servent à la rotation; un historique par établissement pourra limiter les répétitions locales. Fuseau de référence proposé : UTC. Les compteurs et leur collecte fiable restent à implémenter.

## Décision du 13 décembre 2026 — remplace la cadence mensuelle
Rotation de 50 % tous les 15 jours exactement, par catégorie et niveau, selon les apparitions des 15 jours précédents. Fenêtres consécutives de 15 jours en UTC, ancrage à la première publication effective. Maintenir le délai de six mois avant réintroduction et bloquer la publication si le stock validé est insuffisant. Les rapports mensuels peuvent rester disponibles en complément. Le calendrier automatique reste à implémenter.

## Rotation adaptative
Le taux de 50 % devient un plafond par catégorie et niveau. Une catégorie non utilisée ne subit aucune rotation. La simulation exclut également les questions sans apparition dans la période : quota = min(nombre de questions jouées, moitié du stock actif arrondie à l'entier inférieur). Cette extension préserve les questions inédites. Publication automatique toujours non implémentée.

## Répartition validée des difficultés
Chaque catégorie de 100 questions vise 50 faciles (niveaux internes 1–2, 100 points), 30 intermédiaires (niveau 3, 200 points), 20 difficiles (niveaux 4–5, 300 points). Les dix catégories visent ensemble 500 faciles, 300 intermédiaires et 200 difficiles. Les nouvelles questions comblent prioritairement les déficits de chaque catégorie et difficulté. Les remplacements tous les 15 jours conservent la difficulté et respectent le plafond de rotation déjà défini. Les questions difficiles doivent rester accessibles à un public de bar, sans spécialisation excessive.

## Pilotage par les usages — 15 décembre 2026

Avant chaque ajout, exécuter `node server/question-plan.mjs 50`. Le lot proposé tient compte des places restantes. Les archives ne consomment aucune place. À 100 actives dans une catégorie, arrêter les ajouts nets et poursuivre la vérification des questions existantes.

Distinguer les parties lancées avec une catégorie choisie des apparitions dans un tirage toutes catégories. Une forte demande observée pourra justifier davantage de questions ou une rotation plus fréquente après validation. Conserver les thèmes inutilisés sans rotation. Une absence de données ne suffit pas à conclure qu’un thème est délaissé. Aucun retrait ou changement de thème automatique.

## Suivi documentaire
Une question intégrée n'est pas nécessairement vérifiée. Le suivi documentaire doit être indexé par identifiant stable et contenir une source précise, une explication, la date de consultation et un statut de validation. Une référence non consultée ne vaut pas validation. Les questions ambiguës ou redondantes sont archivées sans réutiliser leurs identifiants ; les remplacements sont ajoutés en fin de catalogue. État de référence : 508 entrées historiques, 8 archivées, 500 actives (247 faciles, 152 intermédiaires, 101 difficiles). Ce bilan quantitatif ne constitue pas une certification documentaire.

## Contrôles à chaque publication
Exécuter `node --test server/question-bank.test.mjs` et relever les effectifs actifs, archivés et les déficits par catégorie. Les tests structurels ne prouvent ni l’exactitude des réponses ni l’absence de doublons de sens. Ne pas confondre stock actif et stock documentaire validé. La rotation ne doit pas publier de remplacement non vérifié.

## Audit éditorial du 14 décembre 2026 — lot 1

Base de comparaison `b07177d5f1f531f5f4877f4b50f32db1a3c40afd`. Sélection des 100 premières questions actives en attente de vérification, triées par identifiant croissant. Le dernier identifiant examiné est 116. Pour poursuivre sans recouvrement, commencer à 117.

Lecture des libellés, des quatre choix et des corrigés. Comparaison avec les autres questions actives par mots communs, réponse normalisée et recherche de correspondances croisées entre question et réponse. Les décisions restent éditoriales. Par exemple, les questions 65 et 218 ont la même réponse mais portent sur deux éditions différentes de la Coupe du monde. Les questions 3 et 606 demandent respectivement le peintre et le titre du tableau.

| Ancien ID | Nouvel ID | Décision |
| --- | --- | --- |
| 31 | 641 | Conserver 552, qui demande de reconnaître Wimbledon grâce au sport, au gazon et à la ville. |
| 38 | 642 | Le terme « standard » laisse une ambiguïté. La [définition du R&A](https://www.randa.org/rog/definitions) admet un tour de 18 trous ou moins. |
| 49 | 643 | La mention « XV » donnait le nombre attendu. |
| 215 | 644 | La valeur du panier figurait dans le nom de la ligne. |
| 281 | 645 | Conserver 74 sur la chute du mur de Berlin. La variante historique 546 reste archivée. |
| 571 | 646 | Conserver 102 sur Christophe Colomb et 1492. |
| 301 | 647 | Conserver 93 sur le mascarpone dans le tiramisu. |
| 101 | 648 | Le nom scientifique donnait le genre. Reconnaissance par la forme des feuilles. |
| 105 | 649 | Les traités de Westphalie étant multiples, demander leur nom collectif. |

Cinq retraits dans le lot et quatre hors lot lors du rapprochement avec le reste du catalogue. Les 95 questions conservées dans le lot restent en attente de vérification documentaire. À préciser lors de cette vérification, notamment les effectifs par équipe (11, 33 et 42), le format de jeu aux fléchettes (6 et 32) et la durée réglementaire du match (44).

Les neuf remplacements disposent chacun d’une référence consultée, d’une explication et d’une date dans `js/question-review.js`. Les anciens résultats gardent leurs identifiants. Le nombre de questions actives par catégorie et par niveau interne est inchangé. Après contrôle, 586 actives dont 96 documentées et 490 en attente, 64 archivées. Les 100 relectures ne s’ajoutent pas au compteur des validations.


## Audit éditorial du 14 décembre 2026 — lot 2

Sur la base `5a84098356c542637d057c9329d400b0c4a9e3e2`, sélection des 100 premières questions actives en attente à partir de 117 inclus, par identifiant croissant. Dernier ID étudié 229. **Reprendre à 230**. Les dix catégories figurent dans ce lot de 46 faciles, 20 intermédiaires et 34 difficiles.

Lecture des libellés, des quatre choix et des corrigés. Comparaison avec les 636 actives par réponses normalisées, mots communs et associations inversées. Les questions 157 et 224 portent sur deux romans de Dumas, 175 et 359 sur le réalisateur et un personnage de Pulp Fiction, 216 et 660 sur la surface et le palmarès de Roland-Garros. Ces questions restent distinctes.

| ID archivé | Remplacement | Motif |
| --- | --- | --- |
| 124 | 700 | Le libellé donnait « tomatillo ». Nouvelle question sur le Last Word. |
| 140 | 701 | Conserver 465, plus précis sur les trois lois de Kepler. |
| 188 | 702 | La proximité entre prune et pruneau rendait le choix presque automatique. Remplacement par le kir. |
| 190 | 703 | Éviter de désigner les pignons comme des noix. Ancrer la question dans la recette de Gênes. |
| 191 | 704 | Éviter la désignation imprécise d’un pays par « Corée ». Identifier le kimchi à partir de sa préparation. |
| 205 | 705 | Même association Lisbonne–Tage que 536 en sens inverse. |
| 208 | 706 | Forme anglaise « Sunda » dans un quiz en français. Remplacement par Yellowstone. |
| 492 | 707 | Hors lot. L’unité de fréquence et son éponyme se recoupent avec 139. |
| 534 | 708 | Hors lot. La coccinelle reproduit le décompte des pattes de l’insecte adulte en 125. |

Les 93 questions conservées du lot restent en attente documentaire. Lors de leur vérification, préciser notamment la version originale du titre musical en 179 et la portée du terme « ville » en 167. Les deux retraits hors lot sont exclus des 100 relectures.

Les neuf nouvelles fiches de `js/question-review.js` renvoient aux sources consultées avec explication et date. Chaque remplacement conserve la catégorie et le niveau interne de l’ancienne question. Les 700 entrées antérieures restent disponibles pour les parties historiques. Après contrôle, 709 entrées dont 636 actives (318 faciles, 191 intermédiaires, 127 difficiles) et 73 archives. Parmi les actives, 155 vérifiées et 481 en attente. Gain net de neuf vérifications et de zéro question active.


## Simulation serveur par période complète — 14 décembre 2026

Dans `server/rotation.mjs`, appeler `completedRotationPreview(catalog, {publishedAt, now, history, store})` avec le catalogue du serveur, son historique et son registre de salles. Les deux dates sont des horodatages Unix en millisecondes. Fournir l’instant réel de la première publication. Avant quinze jours révolus, la fonction renvoie `null`.

Le rapport couvre la dernière période terminée de quinze jours UTC, début inclus et fin exclue. Les champs `from` et `until` donnent les bornes. Chaque groupe de `groups` indique sa catégorie, son niveau, son effectif actif et les identifiants candidats avec leurs nombres d’apparitions. Une partie à cheval sur la borne contribue à chaque période selon l’heure de lancement de chaque question. La salle et son historique sont dédupliqués par partie et question. Les égalités sont départagées par identifiant faute de dates individuelles d’activation.

L’aperçu glissant reste disponible via `rotationPreview`. La simulation dépend de la conservation des données du serveur local. Elle ne planifie aucune publication, ne modifie pas Firebase et ne vérifie pas le stock de remplacements ni le délai de six mois avant réintroduction.


## Contrôle des remplacements — 15 décembre 2026

Le serveur peut contrôler une simulation avec `planRotation(catalog, reserve, context)` dans `server/rotation-plan.mjs`. Le contexte est celui de `completedRotationPreview`. Le catalogue complet doit contenir l’identifiant, la catégorie et le niveau interne de chaque question. La réserve est une liste ordonnée d’identifiants sélectionnés explicitement par la rédaction. Ne jamais y verser automatiquement les archives de doublons et de questions ambiguës.

Chaque entrée de remplacement doit porter `archived: true`, sa propre fiche `review` conforme à `validReview` et un champ `withdrawnAt`. Réserver la valeur explicite `null` aux inédites. Pour une ancienne question, renseigner l’instant du dernier retrait en millisecondes Unix. Une date manquante exclut la question. Le calcul retient six mois calendaires UTC à la même heure, avec report au dernier jour du mois cible si nécessaire.

Avant la première échéance, le résultat est `null`. Ensuite, `empty` indique une absence de candidates, `blocked` fournit les manques par catégorie et niveau dans `shortages` sans proposer de changements partiels, et `ready` fournit les couples de remplacement dans `changes`. Les identifiants en double déclenchent une erreur.

Ce contrôle ne publie rien. La rédaction reste responsable des sources et des doublons de sens. La simulation ne persiste pas les dates de retrait et ne déclenche aucune écriture dans Firebase.


## Audit éditorial du 15 décembre 2026 — lot 3

Base `f3712d412fe5209236ff85320b7034d21ce76f05`. Les 100 premières questions actives en attente à partir de 230, classées par identifiant, couvrent les dix catégories. Le lot initial comprend 45 faciles, 46 intermédiaires et 9 difficiles. Dernier identifiant étudié 350. **Reprendre à 351**.

Lecture des libellés, des quatre choix et des corrigés. Comparaison aux 686 actives par mots communs, réponses normalisées et associations inversées. Les questions 230 et 474 demandent respectivement le roi et la date de Marignan. Les questions 270 et 436 portent sur deux propriétés de l’iris. Les questions 244 et 298 ont la même réponse mais concernent la tarte Tatin et le cidre. Ces paires sont conservées.

| ID archivé | Remplacement | Motif |
| --- | --- | --- |
| 258 | 762 | Un jeu « standard » est ambigu. Préciser le bridge et demander le nombre de cartes par main. |
| 290 | 763 | Le titre donnait l’animal. Demander le père de Simba et retirer l’exception du test. |
| 299 | 764 | Le pluriel « carottes » donnait la réponse. Remplacer par une question sur le gaspacho. |
| 315 | 765 | « Pulmonaires » suggérait le poumon, déjà demandé indirectement en 266. Interroger sur le lieu des échanges gazeux. |
| 318 | 766 | La crosse et la balle sur gazon pouvaient aussi évoquer le polo proposé parmi les choix. Remplacer par la règle de la talonnade sur penalty. |

Chaque remplacement garde la catégorie et le niveau interne de l’original. Les cinq fiches de `js/question-review.js` indiquent la référence consultée, la date et l’explication. Les 95 autres questions restent en attente documentaire. Lors de leur vérification, préciser en particulier le contexte des règles du bowling en 273 et l’usage du mot « bail » en 341.

Le test de détection couvre désormais le pluriel régulier en « s ». Il ne traite pas toutes les flexions ni les indices indirects. Le cas 664 reste admis car le pied de départ est une donnée nécessaire.

## Audit éditorial du 15 décembre 2026 — lot 4

Base `e1e81b24236a2fca36d98adaa15c5e65c1213fee`. Les 100 premières questions actives en attente à partir de 351, par ID croissant, se terminent en 479. **Reprendre à 480**. Les dix catégories sont représentées, avec 47 faciles, 36 intermédiaires et 17 difficiles.

Lecture des quatre propositions et du corrigé de chaque question. Comparaison aux 686 actives par mots communs, réponses normalisées et relations inversées. Les questions 382 et 442 demandent Lucky Luke à partir de deux animaux différents. Les questions 353 et 726 portent sur le peintre et le nombre de personnages du même tableau. Ces paires sont conservées.

| Archive | Remplacement | Motif |
| --- | --- | --- |
| 364 | 767 | Même légumineuse de la feijoada qu’en 507, au singulier. |
| 371 | 768 | Fraternité de Mario et Luigi déjà demandée en sens inverse en 543. |
| 401 | 769 | Le nom du créateur figurait dans la question. |
| 408 | 770 | Le surnom Air Jordan donnait le nom du joueur. |
| 441 | 771 | Le musée conserve aussi des fragments du tableau homonyme de [Claude Monet](https://www.musee-orsay.fr/fr/oeuvres/le-dejeuner-sur-lherbe-25651), proposé parmi les choix. |
| 458 | 772 | Le couple Sonic et hérisson était inversé en 396. |
| 460 | 773 | Le nom du prix donnait celui de son fondateur. |
| 473 | 774 | L’association entre 1889 et la tour Eiffel était déjà demandée en 384. |

Les huit nouvelles fiches conservent chacune la catégorie et le niveau de la question retirée. Références et explications dans `js/question-review.js`. Les 92 autres questions du lot restent en attente documentaire. Pour la 437, distinguer la mesure directe de pression de son utilisation par un altimètre barométrique.

Après ce lot, 775 identifiants dont 89 archivés et 686 actifs. Les 251 fiches vérifiées incluent les huit remplacements. Gain net de zéro question active.

## Extension du 15 décembre 2026 — identifiants 775 à 824

Depuis la base 7a0ccc4, ajout de 50 questions actives, cinq par catégorie. Le lot comprend 25 faciles, 15 intermédiaires et 10 difficiles. Chaque fiche de js/question-review.js indique son explication, la référence consultée et la date. Les difficultés sont estimées.

Après ajout, 825 identifiants dont 736 actifs et 89 archivés. Parmi les actives, 301 ont une fiche vérifiée et 435 restent en attente. L’audit des anciennes questions reprend à 480.

## Audit éditorial du 15 décembre 2026 — lot 5

Base b20ca2b. Sur les 100 actives examinées, 78 étaient en attente entre 480 et 588 inclus et 22 avaient déjà une fiche (589 à 610). Le lot couvre les dix rubriques, avec 44 faciles, 34 intermédiaires et 22 difficiles. Les 22 fiches existantes ne sont pas comptées comme nouvelles vérifications.

Comparaison des réponses normalisées et des inversions question/réponse avec les actives. Les questions 389 et 508 se recoupent sur Les Visiteurs, mais seule la seconde demande un surnom. Les questions 596 et 707 portent sur Vénus, respectivement sur sa température et sa rotation. Aucun retrait. À retravailler en priorité, les indices trop transparents « liège » en 498 et « microscopiques » en 574, puis la difficulté des questions 586 et 587.

Trois corrections sourcées à identifiants, réponses et niveaux constants. La 542 autorise une victoire sous 21, la 550 précise le volley en salle et la 573 distingue le sceau royal de la signature. Références, explications et dates dans js/question-review.js.

Le stock reste de 736 actives et 89 archives. Les 304 fiches vérifiées laissent 432 questions à documenter, dont 75 dans ce lot. Le parcours des anciennes questions en attente a atteint la fin de la banque. Pour la suite, sélectionner les fiches encore en attente par statut, sans compter un nouveau passage comme une vérification.

## Documentation du 15 décembre 2026 — 30 anciennes questions

Sur la base 90fb812, 30 fiches actives en attente sont documentées, sans modifier les énoncés, les choix, les identifiants ou les niveaux. Les références et les explications sont dans js/question-review.js. Pour certaines fiches UNESCO dont l’ouverture directe a échoué, les extraits indexés du site ont permis de vérifier les réponses.

- Géographie (14) — 24, 58, 134, 150, 206, 260, 262, 264, 265, 314, 342, 432, 463, 578.
- Histoire (9) — 74, 75, 104, 229, 284, 286, 384, 444, 475.
- Culture générale (7) — 3, 17, 369, 400, 429, 430, 431.

Sur 736 actives, les fiches vérifiées passent de 306 à 336. Il reste 400 fiches en attente et 89 archives distinctes. Aucun ajout net.

## 15 décembre 2026 — contrôle cinéma

Les fiches 107, 109 et 173 s’appuient sur les pages officielles d’Amblin et du Studio Ghibli. Les sources, explications et dates sont conservées dans js/question-review.js. Le nombre de fiches vérifiées passe de 347 à 350 sur 736 actives. Il reste 386 fiches à vérifier et 89 archives. Aucune modification du catalogue ni des identifiants.

## 15 décembre 2026 — contrôle sport

Les fiches 30, 34 et 35 documentent le barème du rugby à XV, le maillot jaune du Tour et la victoire au volley en salle. Références officielles de World Rugby, du Tour de France et de la FIVB dans js/question-review.js. Le nombre de fiches vérifiées passe de 350 à 353 sur 736 actives. Il reste 383 fiches en attente et 89 archives. Aucun ajout net.

## 16 décembre 2026 — nostalgie et culture populaire

Dix questions originales actives et vérifiées, identifiants 825 à 834, dont cinq faciles, trois intermédiaires et deux difficiles. Les fiches de js/question-review.js donnent la date, une explication et la source (Official Charts, Nintendo, Pixar ou PlayStation). Les dates de vérification suivent désormais le jour civil à Paris.

Le plan de répartition comptait 264 places avant ce lot. Il en reste 254. Les 835 entrées comprennent 89 archives et 746 actives (373 faciles, 224 intermédiaires et 149 difficiles). Parmi les actives, 363 sont vérifiées et 383 restent en attente. Aucun des 825 identifiants précédents n’a changé.

## 16 décembre 2026 — audit transversal de 100 fiches en attente, lot 6

Sur la base a9acfed, les 100 derniers identifiants actifs en attente (417 à 588 inclus) couvrent les dix catégories, avec 34 faciles, 41 intermédiaires et 25 difficiles. Ce second passage sur des questions des lots 4 et 5 prend en compte les ajouts récents. Il ne vaut pas 100 vérifications.

Comparaison des choix et corrigés avec les 746 actives par réponses normalisées, mots communs et inversions. Les 545 et 725 distinguent le peintre et son inspiration. Les 471 et 803 visent deux villes olympiques et deux époques distinctes. Aucun retrait.

- 437. Le pluviomètre remplace l’altimètre parmi les propositions pour éviter une seconde réponse défendable. La question précise l’unité et la station météo.
- 537. Le brouillard et la côte atlantique remplacent l’indice « Namib » qui suggérait directement le nom du pays.
- 559. La date et le musée distinguent le tableau des [variations de Picasso en 1957](https://museupicassobcn.cat/es/coleccion/obra-de-arte/las-meninas-1).

Les trois fiches de js/question-review.js s’appuient sur le Met Office et les extraits indexés de l’UNESCO et du bulletin du Prado. Les réponses correctes, identifiants et niveaux sont conservés. Bilan de 746 actives, dont 366 vérifiées et 380 en attente, et 89 archives. Les 97 autres fiches du lot restent en attente.

## 16 décembre 2026 — sons, météo et animaux

Les identifiants 835 à 844 ajoutent cinq questions de sciences et cinq de nature. Le lot comporte cinq faciles, trois intermédiaires et deux difficiles. Les 835 entrées précédentes sont inchangées. Les sources institutionnelles ont été consultées via leurs extraits indexés. Les fiches 835 et 843 renvoient à la même ressource du NIDCD et expliquent deux mécanismes différents. Un test signale désormais les explications identiques après normalisation dans les fiches actives vérifiées.

Le plan comptait 254 places avant ajout et 244 après. Sur 845 entrées, 89 sont archivées et 756 actives (378 faciles, 227 intermédiaires et 151 difficiles). Les 376 fiches vérifiées incluent les dix nouvelles questions. Les 380 fiches en attente restent à documenter.

## 16 décembre 2026 — Rochefort et patrimoine mondial

Les identifiants 845 à 854 ajoutent cinq questions d’histoire et cinq de géographie, dont trois sur l’Hermione, la Corderie royale et l’île d’Aix. Les fiches donnent les références de Rochefort Océan et de l’UNESCO consultées via leurs extraits indexés. Le nom de la manufacture est réservé à l’explication de la question 846 pour ne pas suggérer sa production.

Le plan laissait 244 places avant le lot et 234 après. Les dix ajouts vérifiés se répartissent en cinq faciles, trois intermédiaires et deux difficiles. Sur 855 entrées, 766 sont actives (383 faciles, 230 intermédiaires, 153 difficiles) et 89 archivées. Parmi les actives, 386 sont vérifiées et 380 restent à documenter. Les 845 anciennes entrées sont inchangées.

## 16 décembre 2026 — gastronomie et culture populaire

Les identifiants 855 à 864 ajoutent cinq questions de gastronomie et cinq de culture. Le lot comprend cinq faciles, trois intermédiaires et deux difficiles, avec notamment les huîtres de Marennes-Oléron et les débuts des Schtroumpfs. Les dix fiches indiquent les explications, les dates et les références consultées via leurs extraits indexés, dont l’INAO, Peanuts et Dupuis.

Le plan laissait 234 places avant ajout et 224 après. Les 855 anciennes entrées sont inchangées. Sur 865 entrées, 776 sont actives (388 faciles, 233 intermédiaires, 155 difficiles) et 89 archivées. Les 396 vérifications comprennent les dix nouvelles questions. Il reste 380 fiches à documenter.

## 16 décembre 2026 — cinéma et musique

Les dix questions 865 à 874 ajoutent cinq sujets de cinéma et cinq de musique (cinq faciles, trois intermédiaires, deux difficiles). Les fiches donnent la date, une explication et la référence consultée via les extraits indexés d’Amblin, DreamWorks, Official Charts, Back to the Future, de l’Académie des Oscars et des Beatles.

Les 865 entrées précédentes sont inchangées. Sur 875 entrées, 786 sont actives (393 faciles, 236 intermédiaires, 157 difficiles) et 89 archivées. Le bilan compte 406 vérifiées et 380 en attente. Le plan passe de 224 à 214 places disponibles.

Le test de banque signale les groupes de questions qui partagent les mêmes choix et la même réponse, quel que soit leur ordre. La comparaison éditoriale reste nécessaire. Par exemple, les questions 145 et 494 portent sur deux romans différents du même auteur. Aucune des dix nouvelles questions ne figure dans les groupes signalés. Aucun retrait automatique.

## 16 décembre 2026 — sport et culture générale

Les identifiants 875 à 884 ajoutent cinq questions de sport et cinq de culture générale, dont les fléchettes, les jouets et les jeux vidéo. Les dix réponses ont été contrôlées auprès des organismes cités dans les fiches, dont la FIDE et Animal Crossing via leurs extraits indexés. Les questions déjà présentes sur le Tour, le rugby, LEGO et Zelda abordent d’autres faits.

Le plan initial laisse 214 places avant ce lot et 204 après. Les 875 entrées antérieures restent inchangées. Sur 885 entrées, 796 sont actives (398 faciles, 239 intermédiaires, 159 difficiles) et 89 archivées. On compte 416 vérifiées et 380 en attente.

## 16 décembre 2026 — nature et histoire

Les identifiants 885 à 894 couvrent six sujets de nature et quatre d’histoire. La question sur la tour Eiffel vise l’événement qui a motivé sa construction, sans redemander sa ville ni sa date d’inauguration. Les dix fiches citent les sources consultées, notamment le zoo de San Diego, la NOAA, l’American Chemical Society, Chambord, Versailles et la Ville de Paris. Certains contrôles utilisent les extraits indexés.

Les 885 premières entrées et difficultés sont conservées. Le plan passe de 204 à 194 places. Sur 895 questions, 806 sont actives (403 faciles, 242 intermédiaires, 161 difficiles), dont 426 vérifiées et 380 en attente. Les 89 archives restent inchangées.

## 17 décembre 2026 — trois questions ibériques

Les questions 91, 334 et 356, repérées dans les groupes de choix communs, portent sur des faits distincts. Les formulations précisent la région de Valence, la spécialité de Belém et le 25 avril. Les fiches citent les extraits indexés consultés sur Spain.info, Visit Portugal et Vie publique. Aucune modification des choix, réponses, niveaux ou identifiants. Le total reste de 806 actives et 89 archives, avec 429 vérifiées et 377 en attente.

## 18 décembre 2026 — trois comédies françaises

Les fiches de Gaumont permettent de distinguer la réalisation des dialogues pour Les Tontons flingueurs (479) et de replacer les maquettes de François Pignon dans Le Dîner de cons (500). Le générique de La Grande Vadrouille (509) a été contrôlé auprès de la Cinémathèque française. Les trois questions conservent leurs identifiants, choix, solutions et niveaux. Chaque fiche porte sa source et sa date de consultation. Le catalogue garde 806 actives et 89 archives. Parmi les actives, 432 sont vérifiées et 374 restent en attente.

## 18 décembre 2026 — le catalogue atteint 900 entrées

Le plan avant ajout laissait 194 places. Cinq questions originales vérifiées, de 895 à 899, portent sur le panda géant, la garniture de l’Espresso Martini, Metroid Dread, le flamant et les origines du Creeper. Les fiches citent les pages consultées du zoo de San Diego et de Minecraft ainsi que les extraits indexés de Nintendo et de l’IBA. Les anciennes questions sur le panda, le flamant et le cocktail abordent d’autres faits.

811 actives (405 faciles, 244 intermédiaires, 162 difficiles), 437 vérifiées et 374 en attente. Les 89 archives restent inchangées. Le plan conserve 189 places.

## 18 décembre 2026 — sport, trois compétitions

Trois questions actives ont été précisées à partir des extraits indexés consultés sur les sites officiels de Roland-Garros (216), de la Ryder Cup (217) et de la FIFA (218). Les explications donnent un détail sur la couleur des courts, les équipes de 1927 et le match décisif de 1950. Les choix, corrigés, niveaux et identifiants sont conservés.

811 actives, dont 440 vérifiées et 371 en attente. Les 89 archives restent inchangées.

## 18 décembre 2026 — Rochefort et son estuaire

Cinq questions originales (900 à 904) documentées sur les pages consultées de l’office de tourisme Rochefort Océan. Elles portent sur la Charente, la passe aux Bœufs, une ancienne fonction de Fort Boyard, les plans du fort Lupin et la collection du musée Africain de l’île d’Aix. La question 651 concernait déjà Fort Boyard, mais demandait de situer le fort.

Le plan avant ajout laissait 189 places. Le catalogue compte maintenant 816 actives (407 faciles, 246 intermédiaires et 163 difficiles), dont 445 vérifiées et 371 en attente. Les 89 archives restent inchangées. Il reste 184 places.

## 18 décembre 2026 — trois disques de rock

Les extraits indexés des discographies officielles de Pink Floyd (117), U2 (361) et AC/DC (525) confirment les années et l’ordre des titres. Les formulations précisent les enregistrements visés. L’entrée 451, proche de la 117, reste archivée. Les choix, corrigés, identifiants et niveaux sont inchangés.

816 actives, dont 448 vérifiées et 368 en attente. 89 archives.

## 18 décembre 2026 — deux escales et un emblème

Les fiches des offices de tourisme de Rome et de Lisbonne et le texte de la loi américaine 118-206 ont été consultés. La question 312 précise le passage par l’île Tibérine. La 336 distingue le statut légal d’oiseau national de la valeur symbolique du pygargue. La 536 situe le port sur l’estuaire du Tage et évite de dire que le fleuve traverse Lisbonne. La question inverse 205 reste archivée.

Trois questions existantes corrigées et vérifiées, sans changement des choix, réponses ou niveaux. Sur 816 actives, 451 sont vérifiées et 365 restent en attente. Les 89 archives restent inchangées.

## 18 décembre 2026 — six questions sur l’espace

Le plan avant ajout laissait 184 places. Les identifiants 905 à 910 ajoutent quatre questions de sciences, une d’histoire et une de culture générale. Les fiches de la NASA et de l’Agence spatiale européenne ont été consultées pour chaque réponse. Les sources et explications figurent dans le registre de vérification. La comparaison avec les entrées existantes distingue par exemple le diamètre de Jupiter de sa vitesse de rotation (701) et le premier vol humain du premier pas sur la Lune (800).

911 entrées, 822 actives (410 faciles, 248 intermédiaires, 164 difficiles), 457 vérifiées, 365 en attente et 89 archives. Il reste 178 places.

## 18 décembre 2026 — souvenirs de bandes dessinées

Le plan avant ajout laissait 178 places, dont quatre faciles et deux intermédiaires proposées en Culture. Les questions 911 à 916 occupent ces six places. Les fiches de Dupuis, du Parc Astérix et des sites officiels de Tintin et des Schtroumpfs ont été consultées. Les liens et explications sont consignés par identifiant. La piste du château ayant inspiré Moulinsart a été écartée, car la question 609 traite déjà ce sujet.

917 entrées, 828 actives (414 faciles, 250 intermédiaires et 164 difficiles), dont 463 vérifiées et 365 en attente. Les 89 archives restent inchangées. Culture atteint 87 actives (43/26/18). Il reste 172 places au total.

## 18 décembre 2026 — le tour de France au comptoir

Le plan avant ajout laissait 172 places. Les neuf questions 917 à 925 occupent les cinq places faciles, trois intermédiaires et une difficile proposées en Gastronomie pour ce lot. Les trois pages de France.fr sur les terroirs, Lyon et la Côte d’Azur ont été consultées. Les liens, les explications et la date figurent dans le registre. La comparaison avec les questions existantes distingue notamment la farine de la socca du pois chiche utilisé dans le houmous et les falafels.

926 entrées, 837 actives (419 faciles, 253 intermédiaires et 165 difficiles), dont 472 vérifiées et 365 en attente. Les 89 archives restent inchangées. Gastronomie atteint 86 actives (43/26/17). Il reste 163 places au total.

## 18 décembre 2026 — huit escales géographiques

Le plan avant ajout laissait 163 places. Les identifiants 926 à 933 suivent la proposition de quatre faciles, deux intermédiaires et deux difficiles en Géographie. Les fiches de l’UNESCO et de son programme sur les réserves de biosphère ont été consultées. La piste de Gizeh a été écartée pour éviter la proximité avec la question 354. La nouvelle question sur le Parthénon demande de situer le monument, la 325 porte sur ses bâtisseurs.

934 entrées, 845 actives (423 faciles, 255 intermédiaires et 167 difficiles), dont 480 vérifiées et 365 en attente. Les 89 archives restent inchangées. Géographie atteint 89 actives (44/27/18). Il reste 155 places au total.

## 18 décembre 2026 — six rencontres sous la mer

Le plan avant ajout laissait 155 places et proposait six questions faciles en Nature. Les identifiants 934 à 939 suivent cette proposition. Les fiches de l’aquarium de Monterey et de la NOAA ont été consultées. Sources, explications et dates figurent dans le registre. La piste du plus grand animal a été écartée pour sa proximité avec la question 8. La 934 porte sur le refuge du poisson-clown et la 805 sur son identification au cinéma.

940 entrées, 851 actives (429 faciles, 255 intermédiaires et 167 difficiles), dont 486 vérifiées et 365 en attente. Les 89 archives restent inchangées. Nature atteint 89 actives (44/28/17). Il reste 149 places.

## 18 décembre 2026 — souvenirs de compétitions sportives

Le plan avant ajout laissait 149 places. Les identifiants 940 à 947 suivent les trois places intermédiaires et cinq difficiles proposées en Sport. Les palmarès et récits officiels de l’UEFA, de la Formule 1, de Roland-Garros et de Paris-Roubaix ont été consultés. Chaque fiche conserve sa source, son explication et la date. La comparaison avec les questions sportives distingue notamment le trophée de l’Euro des vainqueurs de chaque édition et le nom de l’écurie de Button de la question 410 sur le champion de 1996.

948 entrées, 859 actives (429 faciles, 258 intermédiaires et 172 difficiles), dont 494 vérifiées et 365 en attente. Les 89 archives restent inchangées. Sport atteint 90 actives (45/27/18). Il reste 141 places.

## 18 décembre 2026 — sciences du quotidien et géologie

Le plan avant ajout proposait 5 faciles, 3 intermédiaires et 2 difficiles en Sciences. Les ID 948 à 957 couvrent notamment la condensation sur un verre froid, le vent en terrasse et les roches volcaniques. Les documents consultés proviennent du National Weather Service, de l’USGS et du National Park Service. Les questions sur le vent distinguent sa direction et sa vitesse. La question 437 porte sur la pression. Les deux questions sur l’échelle de Mohs visent des minéraux différents, sans révéler l’autre réponse dans les choix.

958 entrées, 869 actives (434 faciles, 261 intermédiaires et 174 difficiles), dont 504 vérifiées et 365 en attente. Les 89 archives restent inchangées. Sciences atteint 91 actives (45/28/18). Il reste 131 places.

## 18 décembre 2026 — souvenirs d’Europe

Histoire avait encore 10 places faciles et 4 intermédiaires. Le lot 958 à 965 en utilise 6 et 2, aucune difficile. Les documents consultés proviennent de l’Union européenne, de la Banque centrale européenne, de la Banque de France et de Getlink. La question 475 sur le traité de Maastricht reste distincte de celle sur les frontières. Les deux questions relatives à l’euro portent sur la mise en circulation des espèces et le taux de conversion.

966 entrées, 877 actives (440 faciles, 263 intermédiaires et 174 difficiles), dont 512 vérifiées et 365 en attente. Les 89 archives restent inchangées. Histoire atteint 94 actives (46/28/20). Il reste 123 places.

## 18 décembre 2026 — souvenirs de vidéoclub

Le plan avant ajout proposait 4 faciles, 3 intermédiaires et 1 difficile en Cinéma. Les ID 966 à 973 suivent ces quotas. Les extraits consultés de D23 et de 20th Century Studios couvrent huit films de 1989 à 1997. Les questions portent sur les personnages et les situations. La vitesse minimale du bus de Speed reste distincte des 88 miles par heure de Retour vers le futur (870).

974 entrées, 885 actives (444 faciles, 266 intermédiaires et 175 difficiles), dont 520 vérifiées et 365 en attente. Les 89 archives restent inchangées. Cinéma atteint 92 actives (46/28/18). Il reste 115 places.

## 18 décembre 2026 — musique du karaoké au rock

Le plan avant ajout proposait six faciles et une intermédiaire en Musique. Les ID 974 à 980 vont du disco au rap-rock. Les notices du Rock & Roll Hall of Fame, les archives de Bon Jovi et les extraits de la Bibliothèque du Congrès et du site de Whitney Houston documentent ce lot. Le titre de Titanic a été écarté pour éviter un recoupement avec la question 681.

981 entrées, 892 actives (450 faciles, 267 intermédiaires et 175 difficiles), dont 527 vérifiées et 365 en attente. Les 89 archives restent inchangées. Musique atteint 93 actives (46/28/19). Il reste 108 places.

## 19 décembre 2026 — souvenirs du coffre à jouets

Le plan avant ajout laissait 2 places faciles, 9 intermédiaires et 8 difficiles en Culture générale. Les ID 981 à 990 utilisent cinq places intermédiaires et cinq difficiles. Dix notices du National Toy Hall of Fame du Strong National Museum of Play ont été consultées, en page ou par extrait. La première profession de Barbie est distincte des questions musicales 449 et 873. Le lot écarte LEGO et le Rubik’s Cube, déjà abordés plusieurs fois.

991 entrées, 902 actives (450 faciles, 272 intermédiaires et 180 difficiles), dont 537 vérifiées et 365 en attente. Les 89 archives restent inchangées. Culture générale atteint 91 actives (48/26/17). Il reste 98 places.

## 19 décembre 2026 — culture, bandes dessinées et mangas

Le plan avant ajout proposait cinq faciles, trois intermédiaires et une difficile en Culture. Les ID 991 à 999 exploitent les extraits consultés des fiches du Parc Astérix, de Glénat, de Dupuis, de Kana et de Tintin. Le métier d’Obélix est distinct de son amitié avec Astérix et du nom de son chien. Les sujets sur le modèle de Moulinsart et le damier de la fusée ont été écartés car déjà présents.

1 000 entrées, 911 actives (455 faciles, 275 intermédiaires et 181 difficiles), dont 546 vérifiées et 365 en attente. Les 89 archives restent inchangées. Culture atteint 96 actives (48/29/19). Il reste 89 places.

## 19 décembre 2026 — souvenirs du goûter

Les ID 1000 à 1008 ajoutent cinq faciles, deux intermédiaires et deux difficiles en Gastronomie selon le plan préalable. Les extraits officiels des fabricants documentent les recettes, les formes et l’histoire de ces confiseries. La question 246 porte sur le beurre de cacao du chocolat blanc, celle sur Lindt sur le conchage. La saveur de la Tagada et la ville qui donne son nom à Haribo constituent deux faits différents.

1 009 entrées, 920 actives (460 faciles, 277 intermédiaires et 183 difficiles), dont 555 vérifiées et 365 en attente. Les 89 archives restent inchangées. Gastronomie atteint 95 actives (48/28/19). Il reste 80 places.

## 19 décembre 2026 — cartes postales de France

Les ID 1009 à 1018 couvrent cinq faciles, trois intermédiaires et deux difficiles, comme proposé par le plan de 50. Les sources consultées sont France.fr, Cannes Tourisme, le Parc naturel régional de Camargue, le Gouffre de Padirac et Tourisme Bretagne. Le passage du Gois vers Noirmoutier est distinct de la passe aux Bœufs vers l’île Madame (901). L’escale à Nice concerne le front de mer et non la recette de la socca (922).

1 019 entrées, 930 actives (465 faciles, 280 intermédiaires et 185 difficiles), dont 565 vérifiées et 365 en attente. Les 89 archives restent inchangées. Géographie atteint 99 actives (49/30/20). Il reste 70 places au total.

## 19 décembre 2026 — le bal des animaux

Les ID 1019 à 1026 complètent Nature selon le plan préalable de 50 questions (5 faciles, 1 intermédiaire et 2 difficiles). Sources consultées le 19 décembre, sept fiches du zoo de San Diego et un article de Washington State University. La question sur les doigts de l’autruche traite de ses pieds, celle déjà présente de son incapacité à voler.

1 027 entrées, 938 actives (470 faciles, 281 intermédiaires et 187 difficiles), dont 573 vérifiées et 365 en attente. Les 89 archives restent inchangées. Nature atteint 97 actives (49/29/19). Il reste 62 places au total.

## 19 décembre 2026 — Sport au complet

Le plan de 50 laissait cinq places faciles, trois intermédiaires et deux difficiles en Sport. Les ID 1027 à 1036 complètent la catégorie à 100 (50/30/20). Les fiches s’appuient sur les extraits officiels de World Athletics, Formula 1, Roland-Garros, World Rugby, des Lakers, de l’UEFA et du Tour de France. La finale de 1983 porte sur le vainqueur et non sur la surface de jeu. Le Tour de 1903 concerne le premier lauréat, distinct du palmarès de 1991 à 1995.

1 037 entrées dont 948 actives (475 faciles, 284 intermédiaires et 189 difficiles), 583 vérifiées parmi les actives et 365 en attente. Les 89 archives restent inchangées. Il reste 52 places.

## 19 décembre 2026 — correction du doublon 839 et 886

Après l’audit des ID 848 à 947, la question 839 porte désormais sur la queue préhensile de l’hippocampe, d’après [le Monterey Bay Aquarium](https://www.montereybayaquarium.org/visit/exhibits/ocean-in-motion/hold-on-like-a-seahorse), consulté le 19 décembre 2026. Ses quatre choix, leur ordre, la réponse correcte et le niveau restent identiques. La question 886 conserve le fait sur la gestation. Une fiche déjà vérifiée a été mise à jour, sans ajout ni retrait.
