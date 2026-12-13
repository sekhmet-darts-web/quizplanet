# Banque de questions — QuizPlanet

Objectif : 200 questions actives par catégorie, 40 par niveau, renouvellement mensuel de 100 questions (20 par niveau).

## Compatibilité
Les indices historiques sont des identifiants persistants : ne jamais réordonner ni supprimer les entrées existantes. Ajouter les nouvelles questions en fin de banque. Conserver les anciennes versions des modules. Les parties existantes conservent leur ordre et leurs valeurs de points.

## Rotation proposée
Séparer les identifiants actifs du catalogue complet. Chaque mois, sélectionner 20 nouvelles questions validées par niveau et catégorie, retirer autant d'identifiants actifs, archiver sans supprimer. Refuser une rotation si le stock validé est insuffisant. Ne pas réintroduire une question avant six mois. La publication doit être atomique et vérifiée avant déploiement.

## Qualité
Chaque nouvelle question doit avoir quatre choix distincts, une réponse unique, un niveau, une explication, une source pertinente et une date de vérification. La difficulté est une estimation à affiner avec les statistiques anonymisées de réponses. Pas de publication automatique de contenu non vérifié.

## État
V0.2.15 : catalogue versionné et barème enregistré par partie. Rotation et validation automatisées non implémentées. Stock cible non atteint.
