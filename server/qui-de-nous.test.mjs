import test from 'node:test';
import assert from 'node:assert/strict';
import {quiDeNous,questions} from './qui-de-nous.mjs';
const players=['Anna','Bob','Caro','Dan'].map((name,i)=>({name,uid:'private'+i}));
function fixture(n=4){
  let t=0;
  const game=quiDeNous(players.slice(0,n),{clock:()=>t});
  const vote=(i,index,round=1)=>game.act(players[i].uid,{type:'vote',round,index});
  const pass=ms=>{t+=ms;game.tick();};
  return {...game,vote,pass};
}

test('Qui de nous — vote privé, reprise et isolement',()=>{
  const a=fixture(),b=fixture();
  assert.throws(()=>a.phone('intrus'));
  for(const index of [0,4,-1,1.5,'1',null])assert.throws(()=>a.vote(0,index));
  a.vote(0,1);
  assert.throws(()=>a.vote(0,2));
  assert.equal(b.display().received,0);
  assert.equal(a.phone('private0').sent,true);
  assert.equal(a.phone('private1').sent,false);
  const v=a.display();
  assert.doesNotMatch(JSON.stringify(v),/private|"(?:seat|sent|totals|ballots)":/);
  v.names[0]='X';
  assert.equal(a.display().names[0],'Anna');
  a.vote(1,0);a.vote(2,0);a.vote(3,0);
  assert.deepEqual(a.display().totals,[3,1,0,0]);
  assert.throws(()=>a.act('private1',{type:'suite',round:1}));
  a.act('private0',{type:'suite',round:1});
  assert.throws(()=>a.vote(0,1,1));
});

test('Qui de nous — moins de trois bulletins, aucun résultat ni point',()=>{
  const a=fixture();
  a.vote(0,1);a.vote(1,2);
  a.pass(30000);
  assert.equal(a.display().skipped,true);
  assert.equal(a.display().totals,undefined);
  assert.throws(()=>a.vote(2,0));
  a.pass(8000);
  assert.equal(a.display().round,2);
  a.vote(0,1,2);a.vote(2,0,2);a.vote(3,0,2);
  a.pass(30000);
  assert.deepEqual(a.display().scores,[2,1,0,0]);
});

test('Qui de nous — au moins 162 questions distinctes même sans ponctuation ni accents',()=>{
  assert.ok(questions.length>=162);
  for(const q of questions){
    assert.match(q,/^Qui de nous .+ \?$/);
    assert.ok(q.length<=120,q);
  }
  const keys=questions.map(q=>q.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,''));
  assert.equal(new Set(keys).size,questions.length);
});

test('Qui de nous — cinq questions distinctes, ex æquo et aucun bonus de vitesse',()=>{
  const a=fixture(3),seen=new Set();
  for(let round=1;round<=5;round++){
    seen.add(a.display().question);
    a.vote(0,1,round);
    a.pass(29999);
    a.vote(1,2,round);a.vote(2,0,round);
    a.pass(8000);
  }
  assert.equal(seen.size,5);
  assert.equal(a.display().phase,'fin');
  assert.deepEqual(a.display().scores,[5,5,5]);
  assert.deepEqual(a.display().winners,['Anna','Bob','Caro']);
  assert.throws(()=>a.vote(0,1,5));
});

test('Qui de nous — table invalide et partie abandonnée',()=>{
  assert.throws(()=>quiDeNous(players.slice(0,2)));
  assert.throws(()=>quiDeNous([...players,players[0]]));
  const a=fixture();
  for(let i=0;i<5;i++){a.pass(30000);a.pass(8000);}
  assert.deepEqual(a.display().winners,[]);
});

test('Qui de nous — palmarès final des cinq questions, ex æquo et manches sans quorum',()=>{
  const game=fixture(),expected=[];
  for(const [i,targets] of [[1,0,0,0],[1,0,0,1],[1,2],[1,2,0],[]].entries()){
    const round=i+1,question=game.display().question;
    assert.equal(game.display().highlights,undefined);
    targets.forEach((target,seat)=>game.vote(seat,target,round));
    if(targets.length<4)game.pass(30000);
    const outcome=[
      {leaders:['Anna'],votes:3},
      {leaders:['Anna','Bob'],votes:2},
      {skipped:true},
      {leaders:['Anna','Bob','Caro'],votes:1},
      {skipped:true}
    ][i];
    expected.push({round,question,...outcome});
    if(round<5){
      assert.equal(game.phone('private1').highlights,undefined);
      game.pass(8000);
    }
  }
  const view=game.display();
  assert.equal(view.phase,'fin');
  assert.deepEqual(view.highlights,expected);
  assert.doesNotMatch(JSON.stringify(view),/private|"(?:uid|ballots|seat|sent)":/);
  view.highlights[0].leaders[0]='X';
  view.highlights.pop();
  game.pass(60000);
  assert.deepEqual(game.phone('private2').highlights,expected);
  assert.deepEqual(game.display().scores,[6,4,1,0]);
});

test('Qui de nous — bilan personnel des premières places sans bulletins ni manches annulées',()=>{
  const game=fixture(),prompts=[];
  for(const [i,targets] of [[1,0,0,0],[1,0,0,1],[1,0],[1,2,0],[]].entries()){
    assert.equal(game.phone('private0').personalResult,undefined);
    prompts.push(game.display().question);
    targets.forEach((target,seat)=>game.vote(seat,target,i+1));
    if(targets.length<4)game.pass(30000);
    if(i<4){
      assert.equal(game.phone('private1').personalResult,undefined);
      game.pass(8000);
    }
  }
  const leads=[
    {round:1,question:prompts[0],votes:3,tied:false},
    {round:2,question:prompts[1],votes:2,tied:true},
    {round:4,question:prompts[3],votes:1,tied:true}
  ];
  assert.equal(game.display().personalResult,undefined);
  assert.throws(()=>game.phone('intrus'));
  for(const [i,{uid}] of players.entries()){
    const view=game.phone(uid);
    assert.deepEqual(view.personalResult,{leads:leads.slice(i)});
    assert.doesNotMatch(JSON.stringify(view),/private|"ballots":/);
  }
  const first=game.phone('private0');
  first.personalResult.leads[0].votes=99;
  first.personalResult.leads.pop();
  assert.deepEqual(game.phone('private0').personalResult,{leads});
});

test('Qui de nous — deux tables avec les mêmes identifiants, reprise et palmarès séparés sur cinq manches',()=>{
  const a=fixture(),b=fixture();
  for(let round=1;round<=5;round++){
    a.vote(0,1,round);
    b.vote(1,2,round);
    for(const [table,seat] of [[a,0],[b,1]]){
      const tv=table.display();
      assert.equal(tv.round,round);
      assert.equal(tv.received,1);
      assert.doesNotMatch(JSON.stringify(tv),/private|"(?:ballots|totals|target|seat|sent|personalResult)":/);
      const resumed=table.phone(players[seat].uid);
      assert.deepEqual(resumed,{...tv,seat,sent:true,canAdvance:false});
      assert.equal(table.phone(players[1-seat].uid).sent,false);
      assert.throws(()=>table.vote(seat,3,round),/Vote refusé/);
    }
    const waiting=b.phone('private1');
    for(const i of [1,2,3])a.vote(i,0,round);
    assert.deepEqual(a.display().totals,[3,1,0,0]);
    if(round<5)a.act('private0',{type:'suite',round});
    assert.deepEqual(b.phone('private1'),waiting);
    const advanced=a.display();
    for(const i of [0,2,3])b.vote(i,1,round);
    assert.deepEqual(b.display().totals,[0,3,1,0]);
    if(round<5)b.pass(8000);
    assert.deepEqual(a.display(),advanced);
  }
  for(const [table,winner,scores] of [[a,'Anna',[15,5,0,0]],[b,'Bob',[0,15,5,0]]]){
    const tv=table.display();
    assert.equal(tv.phase,'fin');
    assert.deepEqual(tv.scores,scores);
    assert.deepEqual(tv.winners,[winner]);
    assert.deepEqual(tv.highlights.map(h=>h.leaders),Array.from({length:5},()=>[winner]));
    assert.doesNotMatch(JSON.stringify(tv),/private|"(?:ballots|personalResult|seat|sent)":/);
    for(const {uid,name} of players)
      assert.equal(table.phone(uid).personalResult.leads.length,name===winner?5:0);
  }
});
