import test from 'node:test';
import assert from 'node:assert/strict';
import {renderGame,remainingTime} from '../js/ambiance.mjs';

function screen(v){
  const commands=[],nodes=[];
  function add(tag,text){
    const node={tag,text};
    nodes.push(node);
    return node;
  }
  function button(text,click){return Object.assign(add('button',text),{click});}
  renderGame(v,add,button,cmd=>commands.push(cmd),other=>add('other',other.kind));
  return {nodes,commands,find:label=>nodes.find(n=>n.text===label)};
}

test('salon mobile, démarrage réservé à l’hôte à partir de trois joueurs',()=>{
  const v={phase:'lobby',names:['A','B'],host:true};
  assert.ok(screen(v).find('Lancer la partie').disabled);
  v.names.push('C');
  const s=screen(v);
  assert.equal(s.find('Lancer la partie').disabled,false);
  s.find('Lancer la partie').click();
  assert.deepEqual(s.commands,[{type:'start'}]);
  assert.ok(!screen({...v,host:false}).find('Lancer la partie'));
});

test('cartes mobiles, vote sans auto-vote et classement final',()=>{
  const v={kind:'a-cote',phase:'vote',names:['A','B','C'],round:3,lines:['X','Y','Z'],own:1,received:1};
  const s=screen(v);
  assert.ok(!s.find('Y'));
  s.find('Z').click();
  assert.deepEqual(s.commands,[{type:'vote',round:3,index:2}]);
  assert.ok(!screen({...v,sent:true}).find('X'));
  assert.ok(screen({...v,phase:'fin',results:[],scores:[1,3,3],winners:['B','C']}).find('Victoire · B et C'));
});

test('bluff mobile, déclaration privée et verrouillage après vote',()=>{
  const v={kind:'grand-bluff',phase:'story',round:1,names:['A','B','C'],seat:0,narrator:0,score:0};
  v.inspiration='Un karaoké';
  const narrator=screen(v);
  assert.ok(narrator.find('Besoin d’une idée ? Un karaoké'));
  assert.ok(!screen({...v,seat:1}).find('Besoin d’une idée ? Un karaoké'));
  const field=narrator.nodes.find(n=>n.tag==='textarea');
  field.value='  anecdote  ';
  field.reportValidity=()=>true;
  narrator.find('Bluff').click();
  assert.deepEqual(narrator.commands,[{type:'story',round:1,story:'anecdote',trueStory:false}]);
  const vote={...v,phase:'vote',seat:1,story:'<test>',received:0};
  const other=screen(vote);
  assert.ok(other.find('<test>'));
  other.find('Je le crois !').click();
  assert.deepEqual(other.commands,[{type:'vote',round:1,guess:true}]);
  assert.ok(!screen({...vote,hasVoted:true}).find('Je le crois !'));
  assert.ok(!screen({...vote,seat:0}).find('Je le crois !'));
});

test('les trois autres jeux délèguent leurs vues au module dédié',()=>{
  for(const kind of ['dilemme','qui-de-nous','red-flag'])assert.ok(screen({kind,phase:'vote'}).find(kind));
});

test('la phrase peut être relue et modifiée avant tout envoi',()=>{
  const s=screen({kind:'a-cote',phase:'choix',situation:'Voici ___.',hand:['une olive','un kiwi'],names:['A','B','C'],round:2,received:0});
  const submit=s.find('Jouer cette phrase');
  assert.equal(submit.hidden,true);
  s.find('une olive').click();
  assert.ok(s.nodes.some(n=>n.textContent==='Voici une olive.'));
  s.find('un kiwi').click();
  assert.ok(s.nodes.some(n=>n.textContent==='Voici un kiwi.'));
  assert.deepEqual(s.commands,[]);
  submit.click();
  assert.deepEqual(s.commands,[{type:'choix',round:2,index:1}]);
});

test('classement des cartes par points décroissants et rang partagé sans modifier les places',()=>{
  const names=['A','B','C','D'];
  const s=screen({kind:'a-cote',phase:'fin',names,results:[],scores:[1,3,3,0],winners:['B','C']});
  assert.deepEqual(s.nodes.filter(n=>n.tag==='p').map(n=>n.text),
    ['1. B · 3 points','1. C · 3 points','3. A · 1 point','4. D · 0 point']);
  assert.deepEqual(names,['A','B','C','D']);
});

test('Bluff, place et gains détaillés sur le téléphone, masqués sur écran partagé',()=>{
  const v={kind:'grand-bluff',phase:'fin',names:['A','B','C'],round:3,seat:0,narrator:2,story:'Mon récit',
    score:2,points:0,fooled:2,winners:['B'],personalResult:{rank:2,tied:true,correct:1,fooled:1}};
  const s=screen(v);
  assert.ok(s.find('Ta place · 2 sur 3 · ex æquo'));
  assert.ok(s.find('Bonnes réponses · 1 / 2'));
  assert.ok(s.find('Personnes piégées par ton récit · 1'));
  const common=screen({...v,seat:-1});
  assert.ok(common.find('Victoire · B'));
  assert.ok(!common.nodes.some(n=>/^(Ta place|Bonnes réponses|Personnes piégées par ton récit|Ton score|Ton gain)/.test(n.text)));
});

test('Bluff annulé, sans fausse révélation ni rang si toutes les manches sont annulées',()=>{
  const base={kind:'grand-bluff',phase:'fin',names:['A','B','C'],round:3,seat:0,narrator:2,score:0,
    skipped:'votes incomplets',winners:[],personalResult:{rank:1,tied:true,correct:0,fooled:0},possibleGuesses:0,narratorSkipped:true};
  const s=screen(base);
  assert.ok(s.find('Manche annulée · votes incomplets'));
  assert.ok(s.nodes.every(n=>typeof n.text==='string'&&!/undefined|C’était|Ta place|Bonnes réponses|Ton gain/.test(n.text)));
  const partial=screen({...base,winners:['B'],possibleGuesses:1});
  assert.ok(partial.find('Bonnes réponses · 0 / 1'));
  assert.ok(partial.find('Ton tour de récit a été annulé.'));
});

test('Les meilleures répliques sont repliables et réservées au résultat final',()=>{
  const v={kind:'a-cote',phase:'fin',names:['A','B','C'],results:[],scores:[2,2,0],winners:['A','B'],
    bestLines:[{round:1,name:'A',line:'Une olive',points:2},{round:3,name:'B',line:'Du pain',points:2}]};
  const s=screen(v);
  assert.ok(s.find('Les répliques de la soirée · 2 ex æquo'));
  assert.ok(s.find('Une olive')&&s.find('Du pain'));
  assert.ok(!screen({...v,phase:'verdict'}).find('Une olive'));
});

test('Bluff, changer d’idée ne transmet rien et préserve le brouillon',()=>{
  const v={kind:'grand-bluff',phase:'story',round:2,seat:1,narrator:1,names:['A','B','C'],
    score:0,inspirations:['Concert','Camping','Bowling']};
  const s=screen(v);
  const field=s.nodes.find(n=>n.tag==='textarea');
  field.value='Hier soir…';
  const hint=s.find('Besoin d’une idée ? Concert');
  const next=s.find('Autre idée · 1 / 3');
  for(const item of ['Camping','Bowling','Concert']){
    next.click();
    assert.equal(hint.textContent,'Besoin d’une idée ? '+item);
  }
  assert.equal(field.value,'Hier soir…');
  assert.deepEqual(s.commands,[]);
  for(const seat of [-1,0])assert.ok(!screen({...v,seat}).nodes.some(n=>/Concert|Autre idée/.test(n.text)));
});

test('Carnet privé des répliques accessible uniquement à la fin',()=>{
  const v={kind:'a-cote',phase:'fin',names:['A','B','C'],results:[],scores:[0,1,2],winners:['C'],
    myLines:[{round:2,line:'Un drôle de refrain',points:0}]};
  const s=screen(v);
  assert.equal(s.find('Mes répliques').tag,'summary');
  assert.ok(s.find('Manche 2 · 0 voix'));
  assert.ok(s.find('Un drôle de refrain'));
  assert.ok(!screen({...v,phase:'verdict'}).find('Mes répliques'));
  assert.ok(!screen({...v,myLines:undefined}).find('Mes répliques'));
});

test('Le carnet de récits reste accessible après une dernière manche annulée, uniquement sur téléphone',()=>{
  const v={kind:'grand-bluff',phase:'fin',round:3,seat:1,names:['Alice','Bob','Chloé'],
    skipped:'votes incomplets',winners:['Alice'],score:1,
    revealedStories:[{round:1,name:'Alice',story:'<récit>',trueStory:false,fooled:2}]};
  const phone=screen(v);
  assert.equal(phone.find('Revoir les récits dévoilés · 1').tag,'summary');
  assert.ok(phone.find('<récit>'));
  assert.ok(phone.find('Bluff · Personnes piégées · 2'));
  assert.ok(!screen({...v,seat:-1}).find('<récit>'));
  assert.ok(!screen({...v,phase:'reveal'}).find('<récit>'));
});

test('Échanger désélectionne la carte, même lors d’un double appui',()=>{
  const s=screen({kind:'a-cote',phase:'choix',situation:'Voici ___.',hand:['une olive','un kiwi'],
    names:['A','B','C'],round:2,received:0,canExchange:true});
  const exchange=s.find('Échanger cette carte · 1 fois par partie');
  assert.equal(exchange.hidden,true);
  s.find('un kiwi').click();
  assert.equal(exchange.hidden,false);
  exchange.click();
  exchange.click();
  assert.equal(s.find('Jouer cette phrase').hidden,true);
  s.find('Jouer cette phrase').click();
  assert.deepEqual(s.commands,[{type:'exchange',round:2,index:1}]);
});

test('Seul l’hôte voit la commande pour fermer et rouvrir les inscriptions',()=>{
  const v={phase:'lobby',names:['A','B','C'],host:true};
  const open=screen(v);
  open.find('Verrouiller les inscriptions').click();
  assert.deepEqual(open.commands,[{type:'lock'}]);
  const locked=screen({...v,locked:true});
  locked.find('Rouvrir les inscriptions').click();
  assert.deepEqual(locked.commands,[{type:'unlock'}]);
  const guest=screen({...v,locked:true,host:false});
  assert.ok(!guest.find('Rouvrir les inscriptions'));
  assert.ok(guest.nodes.some(n=>n.text.startsWith('Inscriptions fermées')));
});

test('Les cinq salons indiquent les places manquantes et comment rouvrir une table bloquée',()=>{
  for(const kind of ['a-cote','grand-bluff','qui-de-nous','dilemme','red-flag']){
    const v={kind,phase:'lobby',names:['A'],host:true};
    assert.ok(screen(v).find('Il manque deux personnes pour jouer.'));
    v.names.push('B');
    v.locked=true;
    const host=screen(v);
    assert.ok(host.find('Il manque une personne pour jouer.'));
    assert.ok(host.find('Rouvre les inscriptions pour compléter la table.'));
    host.find('Rouvrir les inscriptions').click();
    assert.deepEqual(host.commands,[{type:'unlock'}]);
    const guest=screen({...v,host:false});
    assert.ok(guest.find('Demande à l’hôte de rouvrir les inscriptions.'));
    assert.ok(!guest.find('Rouvrir les inscriptions'));
    v.names.push('C');
    assert.ok(!screen(v).find('Rouvre les inscriptions pour compléter la table.'));
    assert.ok(screen({...v,names:Array.from('ABCDEFGHIJ')}).find('Table complète.'));
  }
});

test('Le téléphone confirme sa disponibilité et peut se raviser avant le départ',()=>{
  const v={kind:'dilemme',phase:'lobby',names:['A','B','C'],readyCount:2,myReady:false};
  const before=screen(v);
  assert.ok(before.find('Prêts à jouer · 2 / 3'));
  before.find('Je suis prêt').click();
  assert.deepEqual(before.commands,[{type:'ready',kind:v.kind}]);
  const after=screen({...v,readyCount:3,myReady:true});
  assert.ok(after.find('Tout le monde est prêt !'));
  after.find('Je ne suis plus prêt').click();
  assert.deepEqual(after.commands,[{type:'unready',kind:v.kind}]);
});

test('Chrono mobile · minutes, dix dernières secondes et attente du serveur',()=>{
  assert.equal(remainingTime(120000),'2 min 00 s');
  assert.equal(remainingTime(61000),'1 min 01 s');
  assert.equal(remainingTime(59999),'1 min 00 s');
  assert.equal(remainingTime(10001),'0 min 11 s');
  assert.equal(remainingTime(10000),'⏳ 10 s');
  assert.equal(remainingTime(1),'⏳ 1 s');
  assert.equal(remainingTime(0),'Temps écoulé');
  assert.equal(remainingTime(-2000),'Temps écoulé');
});
