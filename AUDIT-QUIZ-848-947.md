# QuizPlanet · Audit éditorial 7 du 18 décembre 2026

Base GitHub `502e824fc6da1e7f09bb5dd0acee62db507d4be1`. Les lots 1 à 6 consignés dans QUESTION-BANK.md s’arrêtaient au plus tard à 610. Ici, les 100 ID actifs de 848 à 947 inclus, sans trou, ont été examinés avec leurs quatre choix et leur corrigé. Les 100 avaient déjà une fiche vérifiée. Aucune nouvelle validation de source, modification, rotation ou archive.

## Périmètre et méthode

48 faciles, 31 intermédiaires, 21 difficiles. Géographie 14, Sciences 4, Sport 13, Culture 12, Culture générale 8, Histoire 10, Cinéma 5, Musique 5, Gastronomie 15, Nature 14. La bonne réponse occupe les positions A, B, C et D respectivement 23, 29, 24 et 24 fois dans le fichier, avant tout mélange.

Sur 859 actives, comparaison de 80 850 paires distinctes impliquant le lot (100 × 759 + 4 950). Pour chaque ID du lot, comparer aux ID actifs inférieurs. 27 paires partagent le même corrigé normalisé, 27 la même URL enregistrée et 3 les deux, soit 51 paires à examiner. La recherche d’une réponse dans un autre énoncé complète ce filtre. Les rapprochements ne démontrent pas à eux seuls un doublon.

## Actions recommandées

- **839 et 886, même fait inversé.** La première demande quel poisson a un père qui porte les petits. La seconde donne le nom de l’hippocampe et demande quel parent les porte. Même fiche NOAA utilisée. Éviter leur coapparition. Lors d’une future révision documentée, conserver la formulation de 886, plus précise, et chercher un autre fait pour 839. Aucune suppression automatique.
- **870 révèle un indice décisif pour 387.** La question sur la vitesse nomme la DeLorean alors que 387 demande le modèle. Proposition pour 870, à corrigé inchangé, « Dans Retour vers le futur, quelle vitesse la voiture de Doc doit-elle atteindre pour voyager dans le temps ? »
- **883, distracteur géographique.** L’énoncé précise Londres mais propose le Madison Square Garden. Pour améliorer le choix, retirer « londonienne » du libellé ou documenter une autre salle londonienne comme distracteur.
- **891, indice de longueur.** Le bon choix est nettement plus développé que les autres. Le raccourcir en « De rester unis jusqu’à la Constitution » avant relecture éditoriale.

## Rapprochements conservés

905, 138 et 701 concernent Jupiter avec trois propriétés distinctes. 751 et 896 interrogent la base alcoolisée puis la garniture de l’Espresso Martini. 913 et 916 distinguent la race de Bill et le prénom de la tortue. 940, 942, 946 et 947 visent plusieurs éditions de l’Euro et le nom du trophée. Espacer ces séries si le tirage le permet.

## Reproduction du comptage

Depuis la racine, `node --test server/question-bank.test.mjs` a réussi 17 tests sur 17. Reproduire les décomptes de paires sur la révision indiquée avec Node 24.

```sh
node --input-type=module <<'JS'
import {bank} from './js/questions-v2.js'
import {activeIds} from './js/question-catalog.js'
import {reviewFor} from './js/question-review.js'
const ids = activeIds.filter(i => i >= 848 && i <= 947)
const key = i => bank[i][1][bank[i][2]].toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/^(le |la |l’|les |un |une )/, '')
let pairs = 0, answers = 0, sources = 0, both = 0
for (const i of ids) for (const j of activeIds) if (j < i) {
  const a = key(i) === key(j)
  const s = reviewFor(i).source === reviewFor(j).source
  pairs++
  answers += Number(a)
  sources += Number(s)
  both += Number(a && s)
}
console.log(ids.length, pairs, answers, sources, both)
JS
```
