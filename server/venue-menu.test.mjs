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

import {joinTable} from '../js/bar-auth.mjs';

test('Menu · invitations locales sans requête automatique ni redirection externe',async()=>{
  const html=await readFile(new URL('../bar.html',import.meta.url),'utf8');
  assert.match(html,/id="join-table" hidden/);
  const field={},game={parentElement:{}},button={},status={},paths=[];
  const panel={querySelector:s=>({input:field,select:game,button,'[role=status]':status})[s]};
  const origin='https://quiz.example';
  const reset=joinTable(panel,origin,path=>paths.push(path));
  function type(value){field.value=value;field.oninput();}
  type('001 234');
  button.onclick();
  assert.ok(status.textContent);
  assert.equal(game.parentElement.hidden,false);
  game.value='comptoir';
  button.onclick();
  assert.equal(field.value,'');
  assert.equal(game.value,'');
  type('001-234');
  game.value='ambiance';
  field.onkeydown({key:'Enter',preventDefault(){}});
  assert.deepEqual(paths,['/comptoir.html#001234','/ambiance.html#001234']);
  for(const path of ['/comptoir.html#001111','/ambiance.html#987654']){
    const count=paths.length;
    type(origin+path);
    assert.equal(game.parentElement.hidden,true);
    assert.equal(paths.length,count);
    button.onclick();
    assert.equal(paths.at(-1),path);
  }
  for(const raw of ['1234567','https://quiz.example.evil/ambiance.html#123456',
    origin+'/admin#123456',origin+'/ambiance.html#123456?secret=x','javascript:alert(1)']){
    type(raw);
    button.onclick();
    assert.ok(status.textContent);
  }
  assert.equal(paths.length,4);
  reset();
  assert.equal(field.value,'');
  assert.equal(panel.open,false);
});

test('QR en capture · un seul lien local, validation volontaire et lectures périmées',async()=>{
  const field={},game={parentElement:{}},button={},status={},paths=[];
  const image={parentElement:{hidden:true},files:[{type:'image/png',size:500}]};
  const panel={querySelector:s=>({input:field,select:game,button,'[role=status]':status,'input[type=file]':image})[s]};
  const origin='https://quiz.example',link=origin+'/ambiance.html#000123';
  let codes,closed=0;
  const env={BarcodeDetector:class{detect(){return codes;}},
    createImageBitmap:async()=>({close(){closed++;}})};
  const reset=joinTable(panel,origin,path=>paths.push(path),env);
  assert.equal(image.parentElement.hidden,false);
  panel.open=true;
  for(const values of [[],[link,link],['https://evil.example/ambiance.html#000123'],[link+'?extra'],['000123']]){
    codes=values.map(rawValue=>({rawValue}));
    await image.onchange();
    assert.equal(field.value,'');
    assert.match(status.textContent,/seul QR/);
  }
  for(const path of ['/ambiance.html#000123','/comptoir.html#123456']){
    panel.open=true;
    codes=[{rawValue:origin+path}];
    const before=paths.length;
    await image.onchange();
    assert.equal(paths.length,before);
    assert.equal(field.value,origin+path);
    button.onclick();
    assert.equal(paths.at(-1),path);
  }
  panel.open=true;
  const pending=image.onchange();
  field.value='123456';
  field.oninput();
  await pending;
  assert.equal(field.value,'123456');
  const stale=image.onchange();
  reset();
  await stale;
  assert.equal(field.value,'');
  assert.equal(closed,9);
  panel.open=true;
  image.files[0].size=9000000;
  await image.onchange();
  assert.match(status.textContent,/8 Mo/);
  assert.equal(closed,9);
});

test('Grand groupe · répartir sans ouvrir de salle et conserver le choix d’une table unique',()=>{
  const size={value:'large'},count={parentElement:{}},draw={},status={};
  const panel={querySelector:s=>({select:size,'input[type=number]':count,button:draw,'[role=status]':status})[s]};
  const cards=['comptoir','a-cote','grand-bluff','qui-de-nous','dilemme','red-flag'].map(game=>({
    dataset:{game},querySelector:()=>({textContent:game,focus(){}})
  }));
  suggestGame({querySelector:()=>panel,querySelectorAll:()=>cards},()=>0);
  assert.equal(count.parentElement.hidden,false);
  for(let n=11;n<=99;n++){
    count.value=String(n);
    count.oninput();
    const sizes=status.textContent.match(/tables de (.+) joueurs/)[1].split(' + ').map(Number);
    assert.equal(sizes.reduce((a,b)=>a+b),n);
    assert.equal(sizes.length,Math.ceil(n/10));
    assert.ok(Math.max(...sizes)<=10&&Math.min(...sizes)>=3);
    assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1);
  }
  count.value='17';
  count.oninput();
  for(let i=0;i<5;i++){
    draw.onclick();
    assert.match(status.textContent,/9 \+ 8 joueurs/);
    assert.ok(cards[i+1].open);
  }
  for(const value of ['10','11.5','100','1e1']){
    count.value=value;
    count.oninput();
    assert.ok(draw.disabled);
  }
  count.value='';
  count.oninput();
  draw.onclick();
  assert.ok(cards[0].open);
  size.value='three';
  size.onchange();
  assert.ok(count.parentElement.hidden);
  assert.equal(count.value,'');
});
