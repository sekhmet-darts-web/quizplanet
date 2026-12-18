import test from 'node:test';
import assert from 'node:assert/strict';
import {aCote} from './a-cote.mjs';
import {situations,repliques} from './a-cote-cartes.mjs';
const players=Array.from({length:10},(_,i)=>({uid:'private-'+i,name:'Joueur '+i}));
test('110 situations et 250 répliques distinctes',()=>{
  for(const [list,count] of [[situations,110],[repliques,250]]){
    assert.equal(list.length,count);
    assert.equal(new Set(list.map(s=>s.normalize('NFKC').trim().toLowerCase().replace(/[\p{P}\s]+/gu,' '))).size,count);
    assert.ok(list.every(s=>s.trim()&&s.split('___').length===(list===situations?2:1)));
  }
});
test('les phrases complètes restent courtes et sans saut de ligne sur téléphone',()=>{
  const phrases=new Set();
  for(const prompt of situations){
    for(const card of repliques){
      const line=prompt.replace('___',card);
      phrases.add(line.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]+/gu,' '));
      assert.ok(line.length<=180,line);
      assert.doesNotMatch(line,/[\r\n]|___/);
    }
  }
  assert.equal(phrases.size,situations.length*repliques.length);
});
test('chaque réplique peut remplir un blanc sans accord ni ponctuation finale',()=>{
  for(const line of repliques){
    assert.match(line,/^(un|une|le|la) .+[^.!?… ]$/u);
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
  assert.doesNotMatch(JSON.stringify(a.display()),/private-|"(?:hand|own|votes)":/);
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
  assert.equal(game.display().bestLines.length,50);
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
  assert.equal(new Set(situations.flatMap(s=>repliques.map(r=>s.replace('___',r)))).size,situations.length*repliques.length);
});

test('hôte absent, trois choix réels et deux bulletins, reprise automatique',()=>{
  let t=1000;
  const game=aCote(players.slice(0,4),{clock:()=>t});
  const hand=game.phone(players[0].uid).hand;
  for(const p of players.slice(1,4))game.act(p.uid,{type:'choix',round:1,index:0});
  t=120999;
  game.tick();
  assert.equal(game.display().phase,'choix');
  t++;
  assert.throws(()=>game.act(players[0].uid,{type:'choix',round:1,index:1}));
  assert.equal(game.display().lines.length,3);
  assert.equal(game.phone(players[0].uid).own,-1);
  assert.equal(game.display().deadline,241000);
  const index=game.phone(players[3].uid).own;
  for(const p of players.slice(1,3))game.act(p.uid,{type:'vote',round:1,index});
  t=241000;
  assert.throws(()=>game.act(players[0].uid,{type:'vote',round:1,index}));
  assert.deepEqual(game.display().scores,[0,0,0,2]);
  t+=7999;
  game.tick();
  assert.equal(game.display().phase,'verdict');
  t++;
  game.tick();
  assert.equal(game.display().round,2);
  assert.deepEqual(game.phone(players[0].uid).hand,hand);
  assert.deepEqual(game.display().scores,[0,0,0,2]);
});

test('un bulletin isolé ne révèle ni la cible ni les scores individuels du vote',()=>{
  let t=0;
  const game=aCote(players.slice(0,3),{clock:()=>t});
  for(const p of players.slice(0,3))game.act(p.uid,{type:'choix',round:1,index:0});
  game.act(players[0].uid,{type:'vote',round:1,index:game.phone(players[1].uid).own});
  t=120000;
  game.tick();
  assert.equal(game.display().skipped,'votes insuffisants');
  assert.deepEqual(game.display().results,[]);
  assert.deepEqual(game.display().scores,[0,0,0]);
});

test('une table désertée se termine sans vainqueur ni carte inventée',()=>{
  let t=0;
  const game=aCote(players.slice(0,3),{clock:()=>t});
  for(let round=1;round<=5;round++){
    game.act(players[0].uid,{type:'choix',round,index:1});
    t+=240000;
    game.tick();
    assert.equal(game.display().skipped,'choix insuffisants');
    assert.deepEqual(game.display().results,[]);
    if(round<5)assert.equal(game.display().deadline,t+8000);
    t+=8000;
    game.tick();
  }
  assert.equal(game.display().phase,'fin');
  assert.deepEqual(game.display().winners,[]);
  assert.deepEqual(game.display().bestLines,[]);
  assert.equal(game.display().deadline,null);
});

test('meilleures répliques par manche, ex æquo et dernière manche annulée',()=>{
  let t=0;
  const group=players.slice(0,4);
  const game=aCote(group,{clock:()=>t});
  const expected=[];
  for(const [i,targets] of [[1,2,3,0],[1,0,0,1],[1,0,0,0],[2,2,0,2],[1]].entries()){
    const round=i+1;
    for(const {uid} of group)game.act(uid,{type:'choix',round,index:0});
    assert.equal(game.display().bestLines,undefined);
    const indices=group.map(({uid})=>game.phone(uid).own);
    targets.forEach((target,j)=>game.act(group[j].uid,{type:'vote',round,index:indices[target]}));
    if(round===5){
      t+=120000;
      game.tick();
      assert.equal(game.display().skipped,'votes insuffisants');
    }else{
      assert.equal(game.phone(group[0].uid).bestLines,undefined);
      if(round===3||round===4){
        const index=indices[round===3?0:2];
        expected.push({round,...game.display().results[index]});
      }
      game.act(group[0].uid,{type:'suite',round});
    }
  }
  const view=game.display();
  assert.deepEqual(view.bestLines,expected);
  assert.deepEqual(view.bestLines.map(row=>row.points),[3,3]);
  view.bestLines[0].line='modification locale';
  assert.deepEqual(game.phone(group[1].uid).bestLines,expected);
  assert.doesNotMatch(JSON.stringify(game.display().bestLines),/private-|"(?:hand|own|votes|uid)":/);
});

test('carnet privé des répliques jouées, y compris à zéro voix, hors manches annulées',()=>{
  let t=0;
  const group=players.slice(0,4);
  const game=aCote(group,{clock:()=>t});
  const expected=group.map(()=>[]);
  for(let round=1;round<=5;round++){
    const authors=round===2?group.slice(0,3):group;
    for(const {uid} of authors){
      const {hand,situation,myLines}=game.phone(uid);
      assert.equal(myLines,undefined);
      if(round!==3){
        const i=group.findIndex(p=>p.uid===uid);
        expected[i].push({round,line:situation.replace('___',hand[0]),points:[3,1,0,0][i]});
      }
      game.act(uid,{type:'choix',round,index:0});
    }
    if(round===2){t+=120000;game.tick();}
    const targets=authors.map(({uid})=>game.phone(uid).own);
    for(const [i,{uid}] of group.entries()){
      game.act(uid,{type:'vote',round,index:targets[i===0?1:0]});
      if(round===3)break;
    }
    if(round===3){t+=120000;game.tick();}
    assert.equal(game.display().myLines,undefined);
    if(round<5){
      assert.equal(game.phone(group[0].uid).myLines,undefined);
      game.act(group[0].uid,{type:'suite',round});
    }
  }
  for(const [i,{uid}] of group.entries()){
    const {myLines,scores}=game.phone(uid);
    assert.deepEqual(myLines,expected[i]);
    assert.equal(myLines.reduce((sum,row)=>sum+row.points,0),scores[i]);
    myLines[0].line='modification locale';
    assert.deepEqual(game.phone(uid).myLines,expected[i]);
  }
});

test('échange privé, une seule fois par joueur, sans validation ni prolongation du délai',()=>{
  let t=0;
  const group=players.slice(0,3);
  const game=aCote(group,{clock:()=>t});
  const [a,b,c]=group.map(p=>p.uid);
  const before=game.phone(a),other=game.phone(b),publicView=game.display();
  const exchange={type:'exchange',round:1,index:2};
  assert.equal(before.canExchange,true);
  assert.throws(()=>game.act('intrus',exchange));
  for(const index of [-1,5,0.5,null,'2'])assert.throws(()=>game.act(a,{...exchange,index}));
  assert.deepEqual(game.phone(a),before);
  t=29000;
  const after=game.act(a,exchange);
  assert.equal(after.canExchange,false);
  assert.equal(after.sent,false);
  assert.notEqual(after.hand[2],before.hand[2]);
  assert.deepEqual(after.hand,before.hand.map((card,i)=>i===2?after.hand[2]:card));
  assert.deepEqual(game.phone(b),other);
  assert.deepEqual(game.display(),publicView);
  assert.equal(game.display().canExchange,undefined);
  assert.throws(()=>game.act(a,exchange));
  assert.deepEqual(game.phone(a),after);
  const play={...exchange,type:'choix'};
  game.act(a,play);
  assert.equal(game.phone(a).canExchange,undefined);
  game.act(b,play);
  assert.throws(()=>game.act(b,exchange));
  game.act(c,play);
  assert.throws(()=>game.act(c,exchange));
  assert.equal(game.display().lines[game.phone(a).own],before.situation.replace('___',after.hand[2]));
  t=game.display().deadline;
  game.tick();
  game.act(a,{type:'suite',round:1});
  assert.equal(game.phone(a).canExchange,false);
  assert.throws(()=>game.act(a,{...exchange,round:2}));
  assert.throws(()=>game.act(b,exchange));
  assert.equal(game.phone(b).canExchange,true);
  t=game.display().deadline;
  assert.throws(()=>game.act(b,{...exchange,round:2}));
  assert.equal(game.display().phase,'verdict');
});

test('à dix joueurs, dix échanges jusque dans la dernière manche, cent cartes sans remise',()=>{
  const game=aCote(players);
  const seen=new Set();
  for(let round=1;round<=5;round++){
    for(const [i,{uid}] of players.entries()){
      for(const card of game.phone(uid).hand)seen.add(card);
      if(i%5+1===round){
        const {hand}=game.act(uid,{type:'exchange',round,index:0});
        assert.ok(hand[0]&&!seen.has(hand[0]));
        seen.add(hand[0]);
      }
      game.act(uid,{type:'choix',round,index:0});
    }
    for(const {uid} of players)game.act(uid,{type:'vote',round,index:(game.phone(uid).own+1)%10});
    if(round<5)game.act(players[0].uid,{type:'suite',round});
  }
  assert.equal(seen.size,100);
  assert.deepEqual(game.display().scores,players.map(()=>5));
});

test('six joueurs, deux minutes par étape et passage immédiat à la dernière réponse',()=>{
  let t=0;
  const group=players.slice(0,6);
  const game=aCote(group,{clock:()=>t});
  for(let round=1;round<=5;round++){
    assert.equal(game.display().deadline,t+120000);
    const choose=p=>game.act(p.uid,{type:'choix',round,index:0});
    group.slice(0,5).forEach(choose);
    t+=45000;
    game.tick();
    assert.equal(game.display().phase,'choix');
    choose(group[5]);
    assert.equal(game.display().phase,'vote');
    assert.equal(game.display().deadline,t+120000);
    const targets=group.map(p=>game.phone(p.uid).own);
    const vote=(p,i)=>game.act(p.uid,{type:'vote',round,index:targets[(i+1)%6]});
    group.slice(0,5).forEach(vote);
    t+=119999;
    game.tick();
    assert.equal(game.display().phase,'vote');
    vote(group[5],5);
    assert.equal(game.display().phase,round<5?'verdict':'fin');
    assert.deepEqual(game.display().scores,group.map(()=>round));
    if(round<5){t+=8000;game.tick();}
  }
});

test('Deux tables de six sur cinq manches, reprise et carnets séparés pour les mêmes comptes',()=>{
  const group=players.slice(0,6);
  const tables=[0,1].map(favorite=>({
    game:aCote(group,{clock:()=>1000}),favorite,books:group.map(()=>[])
  }));
  function publicView(game){
    const view=game.display();
    assert.doesNotMatch(JSON.stringify(view),/private-|"(?:hand|own|votes|choices|sent|myLines|notebooks)":/);
    return view;
  }
  for(let round=1;round<=5;round++){
    for(const {game,books} of tables){
      const {situation}=publicView(game);
      for(const [i,{uid}] of group.entries()){
        const index=round-1;
        const card=game.phone(uid).hand[index];
        game.act(uid,{type:'choix',round,index});
        if(publicView(game).phase==='choix'){
          assert.equal(game.phone(uid).sent,true);
          assert.equal(game.phone(uid).hand,undefined);
          assert.equal(publicView(game).lines,undefined);
        }
        books[i].push({round,line:situation.replace('___',card)});
      }
    }
    for(const [i,{uid}] of group.entries()){
      for(const {game,favorite,books} of tables){
        const view=publicView(game);
        assert.equal(view.received,i);
        assert.equal(view.results,undefined);
        const own=game.phone(uid).own;
        assert.equal(view.lines[own],books[i].at(-1).line);
        const target=i===favorite?2:favorite;
        const vote={type:'vote',round,index:game.phone(group[target].uid).own};
        game.act(uid,vote);
        if(i===0){
          const resumed=game.phone(uid);
          assert.equal(resumed.sent,true);
          assert.equal(resumed.own,own);
          assert.throws(()=>game.act(uid,vote),/Vote refusé/);
        }
      }
    }
    for(const {game,favorite,books} of tables){
      const view=publicView(game);
      assert.equal(view.phase,round===5?'fin':'verdict');
      const points=group.map((_,i)=>i===favorite?5:i===2?1:0);
      assert.deepEqual(view.scores,points.map(p=>p*round));
      for(const [i,{uid}] of group.entries()){
        books[i].at(-1).points=points[i];
        assert.deepEqual(game.phone(uid).myLines,round===5?books[i]:undefined);
      }
      if(round<5)game.act(group[0].uid,{type:'suite',round});
      else assert.deepEqual(view.winners,[group[favorite].name]);
    }
  }
});
