import test from 'node:test';
import assert from 'node:assert/strict';
import {aCote} from './a-cote.mjs';
import {situations,repliques} from './a-cote-cartes.mjs';
const players=Array.from({length:10},(_,i)=>({uid:'private-'+i,name:'Joueur '+i}));
test('30 situations et 100 répliques distinctes',()=>{
  for(const [list,count] of [[situations,30],[repliques,100]]){
    assert.equal(list.length,count);
    assert.equal(new Set(list.map(s=>s.trim().toLowerCase())).size,count);
    assert.ok(list.every(s=>s.trim()&&s.split('___').length===(count===30?2:1)));
  }
});
test('tables séparées, aucune carte privée sur la TV, votes anonymes',()=>{
  const group=players.slice(0,3);
  const a=aCote(group),b=aCote(group);
  assert.throws(()=>aCote(players.slice(0,2)));
  assert.throws(()=>aCote([...group,group[0]]));
  assert.throws(()=>a.phone('intrus'));
  assert.throws(()=>a.act(group[0].uid,{type:'choix',round:1,index:5}));
  const cmd={type:'choix',index:0,round:1};
  for(const {uid} of group){
    assert.equal(a.phone(uid).hand.length,5);
    a.act(uid,cmd);
    assert.throws(()=>a.act(uid,cmd));
    assert.equal(a.phone(uid).hand,undefined);
  }
  assert.equal(b.display().received,0);
  assert.equal(a.display().lines.length,3);
  assert.doesNotMatch(JSON.stringify(a.display()),/private-|hand|own|votes/);
  const uid=group[0].uid,own=a.phone(uid).own;
  assert.throws(()=>a.act(uid,{type:'vote',round:1,index:own}));
  const vote={type:'vote',round:1,index:(own+1)%3};
  a.act(uid,vote);
  assert.throws(()=>a.act(uid,vote));
  assert.equal(a.phone(uid).sent,true);
  assert.equal(a.display().received,1);
});
test('cinq manches à dix, 90 cartes distribuées sans remise et ex æquo',()=>{
  const game=aCote(players),cards=new Set(),prompts=new Set();
  for(let round=1;round<=5;round++){
    prompts.add(game.display().situation);
    for(const {uid} of players){
      for(const card of game.phone(uid).hand){assert.ok(card);cards.add(card);}
      game.act(uid,{type:'choix',round,index:0});
    }
    for(const {uid} of players){
      const index=(game.phone(uid).own+1)%10;
      game.act(uid,{type:'vote',round,index});
    }
    assert.deepEqual(game.display().scores,players.map(()=>round));
    assert.equal(game.display().results.length,10);
    if(round<5){
      assert.throws(()=>game.act(players[1].uid,{type:'suite',round}));
      game.act(players[0].uid,{type:'suite',round});
      assert.throws(()=>game.act(players[0].uid,{type:'choix',round,index:0}));
    }
  }
  assert.equal(cards.size,90);
  assert.equal(prompts.size,5);
  assert.equal(game.display().winners.length,10);
  assert.equal(game.display().phase,'fin');
});

test('les préférences suivent les auteurs malgré le mélange, un point par voix',()=>{
  const group=players.slice(0,3);
  const a=aCote(group);
  for(const {uid} of group)a.act(uid,{type:'choix',round:1,index:2});
  const targets=group.map(p=>a.phone(p.uid).own);
  group.forEach(({uid},i)=>a.act(uid,{type:'vote',round:1,index:targets[i===0?1:0]}));
  assert.deepEqual(a.display().scores,[2,1,0]);
  assert.equal(a.display().results[targets[0]].name,group[0].name);
  assert.equal(new Set(situations.flatMap(s=>repliques.map(r=>s.replace('___',r)))).size,3000);
});
