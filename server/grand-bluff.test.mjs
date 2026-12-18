import test from 'node:test';
import assert from 'node:assert/strict';
import {inspirations,grandBluff,startBluff,tellStory,guessBluff,publicBluff,playerBluff} from './grand-bluff.mjs';

const roster=['Alex','Lou','Cam','Sam'].map((name,i)=>({name,uid:'private'+i}));
const story='J’ai fini un karaoké avec le micro éteint.';
const start=()=>startBluff(roster,1);
const vote=(answer=false)=>tellStory(start(),'private1',story,answer);

test('table, narrateur et appartenance contrôlés',()=>{
  assert.throws(()=>startBluff(roster.slice(0,2)));
  assert.throws(()=>startBluff(roster,4));
  assert.throws(()=>startBluff([...roster,roster[0]]));
  assert.throws(()=>playerBluff(start(),'absent'));
  assert.throws(()=>tellStory(start(),'private0',story,false));
  assert.throws(()=>tellStory(start(),'private1','  ',false));
  assert.throws(()=>tellStory(start(),'private1',story,'false'));
  assert.throws(()=>tellStory(vote(),'private1',story,true));
});

test('mêmes vues publiques et privées quel que soit le secret avant le verdict',()=>{
  const a=guessBluff(vote(),'private0',false);
  const b=guessBluff(vote(true),'private0',true);
  assert.deepEqual(publicBluff(a),{phase:'vote',names:['Alex','Lou','Cam','Sam'],narrator:1,story,received:1});
  assert.deepEqual(publicBluff(a),publicBluff(b));
  for(const {uid} of roster){
    assert.deepEqual(playerBluff(a,uid),playerBluff(b,uid));
    assert.ok(!JSON.stringify(playerBluff(a,uid)).includes('private'));
  }
  assert.equal(playerBluff(structuredClone(a),'private0').hasVoted,true);
  assert.equal(playerBluff(a,'private3').hasVoted,false);
});

test('vote unique sans auto-vote, ni vote anticipé ou extérieur',()=>{
  const state=vote();
  assert.throws(()=>guessBluff(start(),'private0',true));
  assert.throws(()=>guessBluff(state,'private1',true));
  assert.throws(()=>guessBluff(state,'absent',true));
  assert.throws(()=>guessBluff(state,'private2',0));
  const next=guessBluff(state,'private2',false);
  assert.throws(()=>guessBluff(next,'private2',true));
  assert.equal(publicBluff(state).received,0);
});

for(const truth of [false,true])test('révélation, points privés et ordre sans influence, vérité '+truth,()=>{
  const play=order=>order.reduce((round,i)=>guessBluff(round,'private'+i,i===2?truth:!truth),vote(truth));
  const final=play([2,0,3]);
  assert.deepEqual(final,play([3,0,2]));
  assert.equal('votes' in final,false);
  assert.deepEqual(publicBluff(final),{phase:'reveal',names:['Alex','Lou','Cam','Sam'],narrator:1,story,trueStory:truth,fooled:2});
  assert.deepEqual(roster.map(p=>playerBluff(final,p.uid).points),[0,2,1,0]);
  assert.throws(()=>guessBluff(final,'private0',true));
});

test('partie complète, un tour chacun, cumul privé et victoire unique',()=>{
  const game=grandBluff(roster);
  for(let round=1;round<=roster.length;round++){
    const narrator=round-1;
    const before=game.display();
    assert.equal(before.narrator,narrator);
    assert.equal(before.round,round);
    assert.equal(before.phase,'story');
    assert.ok(!('story' in before));
    game.act(roster[narrator].uid,{type:'story',round,story,trueStory:true});
    for(const [i,p] of roster.entries()){
      if(i===narrator)continue;
      game.act(p.uid,{type:'vote',round,guess:i===0});
      assert.throws(()=>game.act(p.uid,{type:'vote',round,guess:false}));
    }
    const result=game.display();
    assert.doesNotMatch(JSON.stringify(result),/private|"(?:score|points|votes|guess)":/);
    assert.equal(result.trueStory,true);
    if(round<roster.length){
      assert.equal(result.phase,'reveal');
      assert.equal(game.phone('private0').canAdvance,true);
      assert.equal(game.phone('private1').canAdvance,false);
      assert.throws(()=>game.act('private1',{type:'suite',round}));
      game.act('private0',{type:'suite',round});
    }
  }
  const end=game.display();
  assert.equal(end.phase,'fin');
  assert.deepEqual(end.winners,['Alex']);
  assert.deepEqual(roster.map(p=>game.phone(p.uid).score),[6,2,2,2]);
  assert.throws(()=>game.act('private0',{type:'suite',round:4}));
  assert.deepEqual(game.display(),end);
});

test('tables isolées, commandes périmées, récupération du téléphone et ex æquo',()=>{
  const game=grandBluff(roster.slice(0,3)),other=grandBluff(roster.slice(0,3));
  assert.throws(()=>game.phone('intrus'));
  assert.throws(()=>game.act('private0',{type:'story',story,trueStory:false}));
  for(let round=1;round<=3;round++){
    const narrator='private'+(round-1);
    game.act(narrator,{type:'story',round,story,trueStory:false});
    assert.throws(()=>game.act('private0',{type:'suite',round}));
    for(const {uid} of roster.slice(0,3)){
      if(uid===narrator)continue;
      assert.throws(()=>game.act(uid,{type:'vote',round:round-1,guess:true}));
      assert.equal(game.phone(uid).hasVoted,false);
      game.act(uid,{type:'vote',round,guess:false});
      if(game.display().phase==='vote'){
        assert.equal(game.phone(uid).hasVoted,true);
        assert.equal('trueStory' in game.display(),false);
      }
    }
    if(round<3)game.act('private0',{type:'suite',round});
  }
  assert.deepEqual(game.display().winners,['Alex','Lou','Cam']);
  assert.equal(other.display().round,1);
  assert.equal(other.display().phase,'story');
  assert.equal(other.phone('private0').score,0);
});

test('au moins 140 amorces courtes et distinctes pour le téléphone',()=>{
  assert.ok(inspirations.length>=140);
  const normalized=inspirations.map(line=>line.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,''));
  assert.equal(new Set(normalized).size,inspirations.length);
  for(const line of inspirations){
    assert.ok(line.trim()&&line.length<=90,line);
    assert.equal(line,line.trim());
    assert.doesNotMatch(line,/[\r\n]/);
  }
});

test('trente idées privées distinctes pour dix joueurs, stables à la reconnexion, libres de toute obligation',()=>{
  const table=Array.from({length:10},(_,i)=>({uid:'uid'+i,name:'Nom'+i}));
  const game=grandBluff(table);
  const seen=new Set();
  for(const [i,{uid}] of table.entries()){
    const round=i+1;
    const view=game.phone(uid);
    assert.equal(view.inspirations.length,3);
    assert.equal(view.inspiration,view.inspirations[0]);
    for(const idea of view.inspirations){
      assert.ok(inspirations.includes(idea));
      seen.add(idea);
    }
    const original=view.inspirations.slice();
    view.inspirations[1]='changement local';
    assert.deepEqual(game.phone(uid).inspirations,original);
    const noHints=v=>{
      assert.ok(!('inspiration' in v));
      assert.ok(!('inspirations' in v));
      const payload=JSON.stringify(v);
      for(const hint of original)assert.ok(!payload.includes(hint));
    };
    noHints(game.display());
    for(const other of table)if(other.uid!==uid)noHints(game.phone(other.uid));
    game.act(uid,{type:'story',story,trueStory:true,round});
    assert.equal(game.display().story,story);
    noHints(game.display());
    for(const player of table)noHints(game.phone(player.uid));
    for(const other of table)if(other.uid!==uid)
      game.act(other.uid,{type:'vote',round,guess:false});
    noHints(game.display());
    for(const player of table)noHints(game.phone(player.uid));
    if(round<table.length)game.act(table[0].uid,{type:'suite',round});
  }
  assert.equal(seen.size,30);
  assert.equal(game.display().phase,'fin');
});

test('bilan privé du Bluff, détail des gains et classement partagé uniquement en fin de partie',()=>{
  const game=grandBluff(roster);
  for(let round=1;round<=roster.length;round++){
    game.act(roster[round-1].uid,{type:'story',round,story,trueStory:true});
    for(const [i,p] of roster.entries()){
      if(i===round-1)continue;
      assert.equal(game.phone(p.uid).personalResult,undefined);
      game.act(p.uid,{type:'vote',round,guess:i===0});
    }
    if(round<roster.length){
      assert.equal(game.phone('private1').personalResult,undefined);
      game.act('private0',{type:'suite',round});
    }
  }
  assert.equal(game.display().personalResult,undefined);
  assert.deepEqual(game.phone('private0').personalResult,{rank:1,tied:false,correct:3,fooled:3});
  const result=game.phone('private1').personalResult;
  assert.deepEqual(result,{rank:2,tied:true,correct:0,fooled:2});
  result.rank=42;
  assert.equal(game.phone('private1').personalResult.rank,2);
});

test('Narrateur absent, vote incomplet et hôte parti, puis dernière manche valide',()=>{
  let t=100;
  const game=grandBluff(roster.slice(0,3),{clock:()=>t});
  const first=game.display().deadline;
  assert.equal(first,120100);
  t=first-1;
  game.tick();
  assert.equal(game.display().phase,'story');
  t++;
  assert.throws(()=>game.act('private0',{type:'story',story,round:1,trueStory:false}));
  assert.equal(game.display().skipped,'récit absent');
  assert.ok(!('inspirations' in game.phone('private0')));
  assert.equal(game.display().deadline,t+12000);
  assert.equal(game.phone('private0').canAdvance,true);
  t+=12000;
  game.tick();
  assert.equal(game.display().round,2);
  assert.equal(game.display().deadline,t+120000);
  game.act('private1',{type:'story',story,round:2,trueStory:false});
  assert.equal(game.display().deadline,t+45000);
  t+=44999;
  game.act('private0',{type:'vote',round:2,guess:false});
  assert.equal(game.display().received,1);
  t++;
  assert.throws(()=>game.act('private2',{type:'vote',round:2,guess:true}));
  assert.equal(game.display().skipped,'votes incomplets');
  for(const uid of ['private0','private1','private2']){
    const v=game.phone(uid);
    assert.equal(v.score,0);
    for(const key of ['story','trueStory','fooled','points','received','hasVoted','inspiration','inspirations','votes']){
      assert.ok(!(key in v));
      assert.ok(!(key in game.display()));
    }
  }
  t+=12000;
  assert.throws(()=>game.act('private0',{type:'suite',round:2}));
  assert.equal(game.display().round,3);
  game.act('private2',{type:'story',round:3,story,trueStory:true});
  game.act('private0',{type:'vote',round:3,guess:true});
  game.act('private1',{type:'vote',round:3,guess:false});
  assert.deepEqual(game.display().winners,['Alex','Cam']);
  assert.equal(game.phone('private2').possibleGuesses,0);
  assert.equal(game.phone('private2').narratorSkipped,false);
  assert.equal(game.phone('private0').possibleGuesses,1);
  assert.equal(game.phone('private0').narratorSkipped,true);
  assert.equal(game.display().deadline,null);
});

test('Tous absents, aucune victoire artificielle et verdict final stable',()=>{
  let t=0;
  const game=grandBluff(roster,{clock:()=>t});
  for(let round=1;round<=4;round++){
    t+=120000;
    game.tick();
    if(round<4)game.act('private0',{type:'suite',round});
  }
  const end=game.display();
  assert.equal(end.phase,'fin');
  assert.deepEqual(end.winners,[]);
  assert.equal(end.deadline,null);
  assert.equal(end.skipped,'récit absent');
  assert.deepEqual(game.phone('private0').revealedStories,[]);
  assert.ok(!('revealedStories' in end));
  t+=900000;
  game.tick();
  assert.deepEqual(game.display(),end);
});

test('Le verdict complet avance automatiquement après douze secondes sans doubler les points',()=>{
  let t=0;
  const game=grandBluff(roster,{clock:()=>t});
  game.act('private0',{type:'story',story,round:1,trueStory:true});
  for(const {uid} of roster.slice(1))game.act(uid,{type:'vote',round:1,guess:false});
  t=11999;
  game.tick();
  assert.equal(game.display().phase,'reveal');
  assert.equal(game.display().deadline,12000);
  t++;
  game.tick();
  game.tick();
  assert.equal(game.display().phase,'story');
  assert.equal(game.display().round,2);
  assert.equal(game.phone('private0').score,3);
});

test('Le carnet final des téléphones conserve seulement les révélations valides, même si la dernière est annulée',()=>{
  let t=0;
  const game=grandBluff(roster,{clock:()=>t});
  for(let round=1;round<=4;round++){
    assert.ok(!('revealedStories' in game.phone('private1')));
    const author=roster[round-1].uid;
    game.act(author,{type:'story',round,story:'Récit '+round,trueStory:round===1});
    for(const {uid} of roster){
      if(uid===author)continue;
      assert.ok(!('revealedStories' in game.phone(uid)));
      game.act(uid,{type:'vote',round,guess:false});
      if(round%2===0){
        t=game.display().deadline;
        game.tick();
        break;
      }
    }
    assert.ok(!('revealedStories' in game.display()));
    if(round<4){
      assert.ok(!('revealedStories' in game.phone(author)));
      game.act('private0',{type:'suite',round});
    }
  }
  assert.equal(game.display().skipped,'votes incomplets');
  const expected=[
    {round:1,name:'Alex',story:'Récit 1',trueStory:true,fooled:3},
    {round:3,name:'Cam',story:'Récit 3',trueStory:false,fooled:0}
  ];
  for(const {uid} of roster){
    const view=game.phone(uid);
    assert.deepEqual(view.revealedStories,expected);
    view.revealedStories[0].story='Altéré';
    view.revealedStories.pop();
    assert.deepEqual(game.phone(uid).revealedStories,expected);
  }
  assert.throws(()=>game.phone('intrus'));
});

test('Deux tables de six en parallèle, dernier vote rejoué et carnets indépendants',()=>{
  const seats=Array.from({length:6},(_,i)=>({uid:'u'+i,name:'J'+i}));
  const a=grandBluff(seats),b=grandBluff(seats);
  for(let round=1;round<=6;round++){
    const author=seats[round-1].uid;
    a.act(author,{type:'story',round,story:'A'+round,trueStory:true});
    b.act(author,{type:'story',round,story:'B'+round,trueStory:false});
    const voters=seats.filter(p=>p.uid!==author);
    const ballot={type:'vote',round,guess:true};
    for(const {uid} of voters.slice(0,-1)){
      a.act(uid,ballot);
      b.act(uid,ballot);
    }
    const last=voters.at(-1).uid;
    a.act(last,ballot);
    assert.throws(()=>a.act(last,ballot),/Vote refusé/);
    assert.equal(a.display().fooled,0);
    assert.equal(b.display().received,4);
    assert.equal(b.phone(last).hasVoted,false);
    assert.ok(!('trueStory' in b.display()));
    b.act(last,ballot);
    assert.equal(b.display().fooled,5);
    for(const game of [a,b]){
      assert.equal(game.display().phase,round===6?'fin':'reveal');
      if(round<6)game.act('u0',{type:'suite',round});
    }
  }
  for(const [game,prefix,correct] of [[a,'A',5],[b,'B',0]]){
    assert.ok(!('revealedStories' in game.display()));
    for(const {uid} of seats){
      const phone=game.phone(uid);
      assert.equal(phone.score,5);
      assert.equal(phone.personalResult.correct,correct);
      assert.equal(phone.personalResult.fooled,5-correct);
      assert.deepEqual(phone.revealedStories.map(r=>r.story),seats.map((_,i)=>prefix+(i+1)));
    }
  }
});

test('Dix joueurs, reprise à une milliseconde du délai et vote expiré sans fuite ni points',()=>{
  let now=0;
  const seats=Array.from({length:10},(_,i)=>({uid:'private'+i,name:'Nom'+i}));
  const game=grandBluff(seats,{clock:()=>now});
  const views=()=>[game.display(),...seats.map(p=>game.phone(p.uid))];
  for(let round=1;round<=10;round++){
    const author=seats[round-1].uid;
    const voters=seats.filter(p=>p.uid!==author);
    const ballot={type:'vote',round,guess:true};
    const cancelled=round===5;
    const before=seats.map(p=>game.phone(p.uid).score);
    game.act(author,{type:'story',round,story:cancelled?'Récit oublié':story,trueStory:!cancelled});
    for(const {uid} of voters.slice(0,-1))game.act(uid,ballot);
    const last=voters.at(-1).uid;
    now=game.display().deadline-1;
    game.tick();
    assert.equal(game.phone(last).hasVoted,false);
    assert.equal(game.phone(voters[0].uid).hasVoted,true);
    assert.equal(game.display().received,8);
    assert.doesNotMatch(JSON.stringify(views()),/private|"(?:inspirations?|trueStory|votes|guess|points|fooled|revealedStories)":/);
    if(cancelled){
      now++;
      game.tick();
      assert.equal(game.display().skipped,'votes incomplets');
      assert.throws(()=>game.act(last,ballot));
      assert.deepEqual(seats.map(p=>game.phone(p.uid).score),before);
      assert.doesNotMatch(JSON.stringify(views()),/Récit oublié|"(?:story|trueStory|votes|guess|hasVoted|received)":/);
    }else{
      game.act(last,ballot);
      assert.equal(game.display().fooled,0);
    }
    if(round<10){
      now=game.display().deadline;
      game.tick();
      assert.throws(()=>game.act(last,ballot),/Manche expirée/);
      assert.equal(game.display().round,round+1);
    }
  }
  assert.equal(game.display().phase,'fin');
  assert.deepEqual(game.display().winners,['Nom4']);
  assert.doesNotMatch(JSON.stringify(views()),/Récit oublié|private|"(?:votes|guess|inspirations?)":/);
  for(const [i,p] of seats.entries()){
    const phone=game.phone(p.uid);
    assert.equal(phone.narratorSkipped,i===4);
    assert.equal(phone.score,i===4?9:8);
    assert.equal(phone.possibleGuesses,phone.score);
    assert.deepEqual(phone.revealedStories.map(r=>r.round),[1,2,3,4,6,7,8,9,10]);
  }
});

test('Une anecdote invisible ne lance pas le vote et peut être corrigée sur le téléphone',()=>{
  let t=1000;
  const game=grandBluff(roster,{clock:()=>t});
  const before=game.phone('private0');
  const submit=story=>game.act('private0',{type:'story',story,trueStory:false,round:1});
  t+=15000;
  for(const empty of ['\u200B','\u200D \u2060','\u0000\u00AD','\uFE0F\u200E\u202E','\u2800']){
    assert.throws(()=>submit(empty),/Anecdote invalide/);
    assert.deepEqual(game.phone('private0'),before);
    assert.equal(game.display().phase,'story');
  }
  const visible='J’ai servi un chef 👨‍🍳 !';
  assert.equal(submit(visible).deadline,t+45000);
  assert.equal(game.display().story,visible);
  assert.equal(game.display().received,0);
});
