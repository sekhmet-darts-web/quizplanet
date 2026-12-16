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

import {recentTables} from '../js/bar-auth.mjs';
import {roomKey} from '../js/ambiance.mjs';

test('Reprise depuis le menu, liens sans code, sans divulgation après déconnexion',async()=>{
  const html=await readFile(new URL('../bar.html',import.meta.url),'utf8');
  assert.match(html,/<section id="recent" hidden/);
  const links={items:[],replaceChildren(){this.items=[];},append(a){this.items.push(a);},
    get childElementCount(){return this.items.length;}};
  const panel={querySelector:()=>links};
  const cards=[...html.matchAll(/data-game="([^"]+)">[\s\S]*?<b>([^<]+)<\/b>[\s\S]*?<a href="([^"]+)"/g)]
    .map(([,game,title,href])=>({dataset:{game},querySelector:s=>s==='summary b'?
      {textContent:title}:{getAttribute:()=>href}}));
  const root={querySelector:()=>panel,querySelectorAll:()=>cards,createElement:()=>({})};
  const saved=new Map([['qp-comptoir','123456'],[roomKey('red-flag'),'654321'],
    [roomKey('grand-bluff'),'999999#'],['qp-ambiance-other','111111']]);
  const refresh=()=>recentTables(root,key=>saved.get(key));
  refresh();
  assert.equal(panel.hidden,false);
  assert.deepEqual(links.items,[
    {href:'/comptoir.html',textContent:'Les Infiltrés du Comptoir'},
    {href:'/ambiance.html?game=red-flag',textContent:'Red Flag'}
  ]);
  for(const card of cards)if(card.dataset.game!=='comptoir')saved.set(roomKey(card.dataset.game),'987654');
  refresh();
  assert.equal(links.items.length,6);
  assert.doesNotMatch(JSON.stringify(links.items),/\d{6}/);
  recentTables(root,null);
  assert.ok(panel.hidden);
  assert.equal(links.items.length,0);
  refresh();
  recentTables(root,()=>{throw Error('Stockage bloqué');});
  assert.ok(panel.hidden);
  assert.equal(links.items.length,0);
  saved.clear();
  refresh();
  assert.ok(panel.hidden);
});

import {suggestGame} from '../js/bar-auth.mjs';

test('Suggestions locales sans lancement, selon la taille de la table et sans répétition avant épuisement',async()=>{
  const html=await readFile(new URL('../bar.html',import.meta.url),'utf8');
  assert.match(html,/id="suggest" hidden/);
  const size={value:''},draw={},status={};
  const panel={querySelector:s=>({select:size,button:draw,'[role=status]':status})[s]};
  let focused;
  const cards=[...html.matchAll(/data-game="([^"]+)"/g)].map(([,game])=>({
    dataset:{game},querySelector(s){
      if(s==='summary')return {focus(){focused=game;}};
      assert.equal(s,'summary b');
      return {textContent:game};
    }
  }));
  suggestGame({querySelector:()=>panel,querySelectorAll:()=>cards},()=>0);
  assert.equal(panel.hidden,false);
  assert.equal(draw.disabled,true);
  function choose(value){size.value=value;size.onchange();}
  function next(){
    draw.onclick();
    assert.deepEqual(cards.filter(c=>c.open).map(c=>c.dataset.game),[focused]);
    assert.ok(status.textContent.includes(focused));
    return focused;
  }
  choose('small');
  assert.ok(draw.disabled);
  draw.onclick();
  assert.equal(focused,undefined);
  choose('three');
  const three=Array.from({length:5},next);
  assert.equal(new Set(three).size,5);
  assert.ok(!three.includes('comptoir'));
  choose('regular');
  const full=Array.from({length:6},next);
  assert.equal(new Set(full).size,6);
  assert.notEqual(next(),full.at(-1));
  choose('large');
  assert.equal(next(),'comptoir');
});
