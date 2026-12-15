import {bank,categoryIndices,difficulty} from "./questions-v2.js";
// Stable IDs: archived entries remain in bank for historical results.
// Revue manuelle des doublons de sens : [question conservée, variante écartée].
// Ne jamais dédupliquer sur la seule réponse : plusieurs questions peuvent la partager.
const duplicatePairs = [
  [465,140], // Kepler et les lois du mouvement planétaire
  [536,205], // Lisbonne et le Tage dans les deux sens
  [139,492], // fréquence et hertz
  [125,534], // six pattes de l’insecte adulte, coccinelle incluse
  [262,462],
  [313,520],
  [26,539],
  [153,464],
  [153,538],
  [61,466],
  [63,541],
  [575,375],
  [37,583],
  [565,245],
  [272,551],
  [319,553],
  [320,468],
  [277,472],
  [279,440],
  [279,544],
  [280,558],
  [381,515],
  [382,557],
  [88,499],
  [588,259],
  [75,283],
  [75,517],
  [166,519],
  [74,546],
  [74,281], // Berlin et 1989
  [102,571], // Colomb et 1492
  [93,301], // tiramisu et mascarpone
  [552,31], // Wimbledon et tennis
  [444,285],
  [83,582],
  [234,446],
  [390,480],
  [90,452],
  [90,513],
  [93,454],
  [93,514],
  [531,195],
  [244,564],
  [423,529],
  [96,304],
  [249,533],
  [305,488],
  [567,306],
  [307,455],
  [399,459], // Scrabble : même identification par les lettres
  [180,482], // Thriller : même artiste et même titre
  [367,457], // Morse : identification par les défenses
  [344,434], // Ljubljana et Slovénie : même association posée dans les deux sens
  [522,428], // Narval : même identification, indice anatomique plus précis
];
export const archivedIds = Object.freeze([
  364,371,401,408,441,458,460,473, // audit 4, remplacées par 767 à 774
  258,290,299,315,318, // audit 3, remplacées par 762 à 766
  335,363,377, // réponse dans le libellé, remplacées par 759 à 761
  124,188,190,191,208, // audit éditorial du 14 décembre, lot 2
  38,49,101,105,215, // formulations ambiguës ou révélant la réponse, audit 2026-12-14
  132, // Statut de Berne ambigu dans le libellé original, remplacé par 589
  269,275,289,292,294,300,447,451,
  ...duplicatePairs.map(([, variant]) => variant)
].sort((a,b) => a-b));
const archived=new Set(archivedIds);
export const activeCategoryIndices=Object.fromEntries(Object.entries(categoryIndices).map(([name,ids])=>[name,ids.filter(id=>!archived.has(id))]));
export const activeIds=Array.from(new Set(Object.values(activeCategoryIndices).flat()));
// Le périmètre peut contenir plusieurs catégories. Ne compter chaque ID actif qu’une fois.
const categoryFor = new Map(Object.entries(activeCategoryIndices)
  .flatMap(([name, ids]) => ids.map(id => [id, name])));

export function rotationCandidates(ids, counts) {
  const groups = new Map();
  for (const id of new Set(ids)) {
    const category = categoryFor.get(id);
    if (category === undefined) continue;
    if (!groups.has(category)) groups.set(category, [[], [], [], [], []]);
    groups.get(category)[difficulty[id] - 1].push(id);
  }

  const selected = [];
  for (const category of Object.keys(activeCategoryIndices)) {
    for (const group of groups.get(category) ?? []) {
      const quota = Math.floor(group.length / 2);
      const played = group.filter(id => {
        const count = counts.get(id);
        return Number.isSafeInteger(count) && count > 0;
      });
      played.sort((a,b) => counts.get(b) - counts.get(a) || a - b);
      selected.push(...played.slice(0, quota));
    }
  }
  return selected;
}
