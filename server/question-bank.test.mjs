// À lancer depuis la racine avec node --test server/question-bank.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {bank, difficulty, categoryIndices} from '../js/questions-v2.js';
import {activeIds, activeCategoryIndices, archivedIds} from '../js/question-catalog.js';

const normalize = text => text.normalize('NFC').toLowerCase()
  .replace(/[’‘]/gu, "'").replace(/\s+/gu, ' ').trim().replace(/\s*\?$/u, '');

test('Le catalogue couvre tous les identifiants, archives comprises', () => {
  assert.equal(bank.length, difficulty.length);
  assert.equal(Object.keys(activeCategoryIndices).length, 10);
  assert.deepEqual([...activeIds, ...archivedIds].sort((a,b) => a-b), bank.map((_,i) => i));
  const excluded = new Set(archivedIds);
  for (const [name, ids] of Object.entries(categoryIndices)) {
    assert.deepEqual(activeCategoryIndices[name], ids.filter(id => !excluded.has(id)), name);
  }
});

test('Chaque question active a quatre choix distincts et un index valide', () => {
  const known = new Map();
  for (const id of activeIds) {
    const [question, options, correct] = bank[id];
    const key = normalize(question);
    assert.ok(key && !known.has(key), 'Question vide ou répétée #' + id + ' / ' + known.get(key));
    known.set(key, id);
    assert.equal(options.length, 4, '#' + id);
    const choices = options.map(normalize);
    assert.ok(choices.every(Boolean) && new Set(choices).size === 4, '#' + id);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < 4, '#' + id);
    assert.ok([1,2,3,4,5].includes(difficulty[id]), '#' + id);
  }
});

test('Bilan par catégorie et difficulté pour préparer le prochain lot', t => {
  function count(ids) {
    const totals = [0,0,0];
    for (const id of ids) totals[difficulty[id] <= 2 ? 0 : difficulty[id] === 3 ? 1 : 2]++;
    return totals;
  }
  t.diagnostic('Faciles / intermédiaires / difficiles. Objectif par catégorie 100 / 60 / 40');
  for (const [name, ids] of Object.entries(activeCategoryIndices)) {
    t.diagnostic(name + ' — ' + count(ids).join(' / '));
  }
  t.diagnostic(activeIds.length + ' actives — ' + count(activeIds).join(' / ') +
    ' et ' + archivedIds.length + ' archivées');
});
