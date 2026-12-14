# Banque de questions — QuizPlanet

Objectif : 2 000 questions actives, soit 200 par catégorie : 100 faciles, 60 intermédiaires et 40 difficiles. Rotation adaptative tous les 15 jours, plafonnée à 50 % par catégorie et niveau interne, uniquement parmi les questions jouées.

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
Pour chaque catégorie de 200 questions : 100 faciles (niveaux internes 1–2, 100 points), 60 intermédiaires (niveau 3, 200 points), 40 difficiles (niveaux 4–5, 300 points). Objectif global sur dix catégories : 1000/600/400. Les nouvelles questions comblent prioritairement les déficits de chaque catégorie et difficulté. Les remplacements tous les 15 jours conservent la difficulté et respectent le plafond de rotation déjà défini. Les questions difficiles doivent rester accessibles à un public de bar, sans spécialisation excessive.

## Suivi documentaire
Une question intégrée n'est pas nécessairement vérifiée. Le suivi documentaire doit être indexé par identifiant stable et contenir une source précise, une explication, la date de consultation et un statut de validation. Une référence non consultée ne vaut pas validation. Les questions ambiguës ou redondantes sont archivées sans réutiliser leurs identifiants ; les remplacements sont ajoutés en fin de catalogue. État de référence : 508 entrées historiques, 8 archivées, 500 actives (247 faciles, 152 intermédiaires, 101 difficiles). Ce bilan quantitatif ne constitue pas une certification documentaire.

## Contrôles à chaque publication
Exécuter `node --test server/question-bank.test.mjs` et relever les effectifs actifs, archivés et les déficits par catégorie. Les tests structurels ne prouvent ni l’exactitude des réponses ni l’absence de doublons de sens. Ne pas confondre stock actif et stock documentaire validé. La rotation ne doit pas publier de remplacement non vérifié.
