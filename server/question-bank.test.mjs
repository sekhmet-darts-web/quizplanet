// À lancer depuis la racine avec node --test server/question-bank.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {bank, difficulty, categoryIndices} from '../js/questions-v2.js';
import {rotationCandidates, activeIds, activeCategoryIndices, archivedIds} from '../js/question-catalog.js';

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
  t.diagnostic('Faciles / intermédiaires / difficiles. Objectif par catégorie 50 / 30 / 20');
  for (const [name, ids] of Object.entries(activeCategoryIndices)) {
    assert.ok(count(ids).every((n,i)=>n<=[50,30,20][i]),name);
    t.diagnostic(name + ' — ' + count(ids).join(' / '));
  }
  t.diagnostic(activeIds.length + ' actives — ' + count(activeIds).join(' / ') +
    ' et ' + archivedIds.length + ' archivées');
});

test('Rotation sans partie jouée ou sans apparition positive', () => {
  for (const ids of Object.values(activeCategoryIndices)) {
    assert.deepEqual(rotationCandidates(ids, new Map()), []);
    assert.deepEqual(rotationCandidates(ids, new Map(ids.map(id => [id, 0]))), []);
  }
});

test('Rotation plafonnée par catégorie et niveau, y compris les groupes impairs', () => {
  for (const [name, ids] of Object.entries(activeCategoryIndices)) {
    const counts = new Map(ids.map(id => [id, 1 + id % 7]));
    const selected = rotationCandidates([...ids].reverse(), counts);
    assert.equal(new Set(selected).size, selected.length, name);
    assert.ok(selected.every(id => ids.includes(id) && !archivedIds.includes(id)), name);
    for (const level of [1,2,3,4,5]) {
      const group = ids.filter(id => difficulty[id] === level);
      const picked = selected.filter(id => difficulty[id] === level);
      assert.equal(picked.length, Math.floor(group.length / 2), name);
      for (const other of group.filter(id => !picked.includes(id))) {
        for (const id of picked) {
          assert.ok(counts.get(id) > counts.get(other) ||
            (counts.get(id) === counts.get(other) && id < other), name);
        }
      }
    }
  }
});

test('Une seule question jouée ne provoque aucun remplacement supplémentaire', () => {
  for (const ids of Object.values(activeCategoryIndices)) {
    for (const id of ids) {
      const eligible = ids.some(other => other !== id && difficulty[other] === difficulty[id]);
      assert.deepEqual(rotationCandidates(ids, new Map([[id, 3]])), eligible ? [id] : []);
    }
  }
});


test('Une sélection globale respecte les mêmes plafonds que dix sélections séparées', () => {
  const counts = new Map(activeIds.map(id => [id, 1 + id % 17]));
  const expected = Object.values(activeCategoryIndices).flatMap(ids => rotationCandidates(ids, counts));
  const actual = rotationCandidates([...activeIds].reverse(), counts);
  assert.equal(actual.length, expected.length);
  assert.deepEqual(new Set(actual), new Set(expected));
});

test('Les archives et répétitions ne peuvent ni gonfler le quota ni entrer en rotation', () => {
  const counts = new Map(bank.map((_, id) => [id, archivedIds.includes(id) ? 100 : 1]));
  const expected = rotationCandidates(activeIds, counts);
  const actual = rotationCandidates([...archivedIds, ...activeIds, ...activeIds, -1, "0"], counts);
  assert.equal(actual.length, expected.length);
  assert.deepEqual(actual, expected);
});

test('Seuls des compteurs entiers positifs et fiables attestent une apparition', () => {
  for (const invalid of ["2", true, 0.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(rotationCandidates(activeIds, new Map(activeIds.map(id => [id, invalid]))).length, 0);
  }
});


test('Une réponse de plusieurs lettres ne doit pas être recopiée dans la question', () => {
  // En 664, gauche est la donnée de départ.
  const exceptions = new Set([664]);
  const words = s => normalize(s).normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const leaks = [];
  for (const id of activeIds) {
    if (exceptions.has(id)) continue;
    const [question, choices, correct] = bank[id];
    const answer = words(choices[correct]).replace(/^(?:le|la|les|l|un|une|du|des) /, '');
    const prompt = " " + words(question) + " ";
    if (answer.length >= 4 && [answer, answer + "s"].some(form => prompt.includes(" " + form + " "))) {
      leaks.push(id);
    }
  }
  assert.deepEqual(leaks, [], 'Examiner les réponses présentes dans leur propre libellé');
});


test('Le quiz initial reste sous les plafonds global et par catégorie', () => {
  assert.ok(activeIds.length <= 1000);
  for (const [name, ids] of Object.entries(activeCategoryIndices)) {
    assert.ok(ids.length <= 100, name + ' dépasse 100 questions actives');
  }
});

test('Patrimoine rochefortais — réponses historiques stables sans dévoiler la Corderie',()=>{
  for(const [id,answer] of [[845,'La Fayette'],[846,'Des cordages'],[850,'L’île d’Aix']]){
    const [,options,correct]=bank[id];
    assert.equal(options[correct],answer);
  }
  assert.doesNotMatch(bank[846][0],/corderie|cordage/i);
});

test('Les questions de gastronomie et culture conservent leurs réponses de référence',()=>{
  for(const [id,answer] of [[857,'La roue'],[861,'Sur le toit de sa niche'],[864,'La navicule bleue']]){
    const [,options,correct]=bank[id];
    assert.equal(options[correct],answer);
  }
});

test('Repérer les mêmes choix et la même réponse malgré un ordre différent', t => {
  function signature([,options,correct]){
    return JSON.stringify([normalize(options[correct]),options.map(normalize).sort()]);
  }
  const first=['Exemple',['A','B','C','D'],0];
  const reordered=['Autre formulation',['D','A','B','C'],1];
  assert.equal(signature(first),signature(reordered));
  assert.notEqual(signature(first),signature(['Exemple',first[1],1]));
  const groups=new Map();
  for(const id of activeIds){
    const key=signature(bank[id]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(id);
  }
  // An identical set is a review signal only. Different facts can share choices.
  for(const ids of groups.values()){
    if(ids.length>1)t.diagnostic('Même corrigé et mêmes choix · ID '+ids.join(', '));
  }
});

test('Sport et culture générale — les dix réponses restent associées aux bons identifiants',()=>{
  const answers=['Le meilleur grimpeur','40','Tu remportes la manche','Sur une île déserte','La tour',
    'Tony Parker','Hyrule','Les années 1990','L’Alexandra Palace','1958'];
  answers.forEach((answer,i)=>{
    const [,options,correct]=bank[875+i];
    assert.equal(options[correct],answer,'#'+(875+i));
  });
  assert.doesNotMatch(bank[883][0],/alexandra|ally pally/i);
});

test('Nature et histoire — les corrigés restent associés aux identifiants 885 à 894',()=>{
  const answers=['Le colibri','Le mâle','L’Exposition universelle','Aucune','François Ier','Deux',
    'De rester unis jusqu’à l’établissement d’une Constitution','Le fer','L’asclépiade','Un mouton, un canard et un coq'];
  answers.forEach((answer,i)=>{
    const [,options,correct]=bank[885+i];
    assert.equal(options[correct],answer,'#'+(885+i));
  });
});

test('Les précisions sur les trois questions ibériques conservent les corrigés',()=>{
  for(const [id,key,answer] of [[91,/Valence/,'Espagne'],[334,/Belém/,'Portugal'],[356,/25 avril/,'Portugal']]){
    const [label,choices,correct]=bank[id];
    assert.match(label,key);
    assert.equal(choices[correct],answer);
  }
});
