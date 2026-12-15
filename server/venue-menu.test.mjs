import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {previewPage} from './theme-preview.mjs';

test('Six résumés natifs accessibles avant de rejoindre une salle',async()=>{
  const html=await readFile(new URL('../bar.html',import.meta.url),'utf8');
  const games=[...html.matchAll(/<details class="game" name="games" data-game="([^"]+)">([\s\S]*?)<\/details>/g)];
  assert.equal(new Set(games.map(m=>m[1])).size,6);
  for(const [,kind,body] of games){
    const [summary,content]=body.split('</summary>');
    assert.doesNotMatch(summary,/<a |<button|onclick/);
    assert.match(summary,/joueurs/);
    assert.match(content,/<p>[^<]{50,240}<\/p>/);
    const href=kind==='comptoir'?'/comptoir.html':'/ambiance.html?game='+kind;
    assert.ok(content.includes('<a href="'+href+'"'));
  }
  assert.doesNotMatch(html,/themeEditor|BAR_THEME_JSON/);
});

test('La prévisualisation privée fonctionne hors ligne et ne lance aucune partie',async()=>{
  const html=await previewPage();
  assert.equal(html.split('<button type="button" disabled>Jouer').length-1,6);
  assert.match(html,/themeEditor\(document/);
  assert.doesNotMatch(html,/<a |<form|<link |fetch\(|bar-auth/);
});
