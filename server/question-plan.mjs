// node server/question-plan.mjs [taille du lot] [--json]
// Plan éditorial uniquement. Aucun ajout ni changement de statut dans le catalogue.
import { pathToFileURL } from 'node:url';
import { activeCategoryIndices } from '../js/question-catalog.js';
import { difficulty } from '../js/questions-v2.js';

const targets = [50, 30, 20];
const sum = numbers => numbers.reduce((a,b) => a+b, 0);

const capacity = sum(targets);
const maxCategories = 10;

export function planQuestions(size = 50, categories = activeCategoryIndices, levels = difficulty) {
  if (!Number.isSafeInteger(size) || size < 0) throw new RangeError('Taille de lot invalide');
  if (Object.keys(categories).length > maxCategories) throw new RangeError('Le quiz initial est limité à 10 catégories');
  const seen = new Set();
  const rows = Object.entries(categories).map(([category, ids]) => {
    const active = [0,0,0];
    for (const id of ids) {
      const level = levels[id];
      if (!Number.isSafeInteger(id) || id < 0 || seen.has(id) || ![1,2,3,4,5].includes(level))
        throw new Error('Identifiant en double ou données invalides pour #' + id);
      seen.add(id);
      active[level <= 2 ? 0 : level === 3 ? 1 : 2]++;
    }
    const missing = targets.map((target,i) => Math.max(0, target-active[i]));
    return {category, active, missing, planned:[0,0,0]};
  });
  const totals = targets.map((_,i) => sum(rows.map(r => r.active[i])));
  const planned = [0,0,0];
  // Un excédent historique dans une rubrique consomme aussi des places au total.
  const available = Math.max(0, maxCategories * capacity - seen.size);
  const missing = Math.min(available, sum(rows.map(r => Math.max(0, capacity - sum(r.active)))));
  const count = Math.min(size, missing);
  for (let n = 0; n < count; n++) {
    // Rééquilibrer d'abord la répartition globale après chaque ajout simulé.
    const expected = seen.size + n + 1;
    let best, score = -Infinity;
    for (const [i, target] of targets.entries()) {
      const gap = expected * target - capacity * (totals[i] + planned[i]);
      for (const row of rows) {
        const left = row.missing[i] - row.planned[i];
        if (left <= 0 || sum(row.active) + sum(row.planned) >= capacity) continue;
        // À difficulté égale, servir la catégorie la plus déficitaire.
        if (gap > score || (gap === score && left > best.left)) {
          best = {row, i, left};
          score = gap;
        }
      }
    }
    best.row.planned[best.i]++;
    planned[best.i]++;
  }
  return {active:totals, missing, requested:size, planned, remaining:missing-count, rows};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const sizes = args.filter(a => a !== '--json');
  if (sizes.length > 1 || (sizes.length && !/^\d+$/.test(sizes[0])))
    throw new Error('Usage : node server/question-plan.mjs [taille du lot] [--json]');
  const plan = planQuestions(sizes.length ? Number(sizes[0]) : 50);
  if (args.includes('--json')) console.log(JSON.stringify(plan));
  else {
    console.log('Faciles / intermédiaires / difficiles');
    console.table(plan.rows.map(r => ({
      Catégorie:r.category, Actives:r.active.join(' / '),
      Écarts:r.missing.join(' / '), Proposées:r.planned.join(' / ')
    })));
    console.log('Lot proposé', plan.planned.join(' / '), '— reste après simulation', plan.remaining);
  }
}
