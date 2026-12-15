import test from 'node:test';
import assert from 'node:assert/strict';
import {renderGame} from '../js/ambiance.mjs';
import {renderNew} from '../js/ambiance-nouveaux.mjs';
import {partyRooms} from './party-rooms.mjs';

for(const kind of ['qui-de-nous','dilemme','red-flag']){
  test('Choix mobiles et résultat de cinq manches · '+kind,()=>{
    const api=partyRooms({access:{ownerUid:'a',venueId:'alpha'}});
    const {code}=api.create('a',kind,'Alice');
    for(const name of ['Bob','Camille'])api.act(code,name,{type:'join',name});
    api.act(code,'a',{type:'start'});
    function screen(uid){
      const v=api.act(code,uid,{type:'liveState'});
      const texts=[],buttons=[];
      renderGame(v,(_,text)=>{texts.push(text);return {textContent:text};},(label,click)=>{const b={label,click};buttons.push(b);return b;},
        command=>api.act(code,uid,command),renderNew);
      return {texts,buttons};
    }
    for(let i=1;i<=5;i++){
      for(const uid of ['a','Bob','Camille']){
        const {buttons}=screen(uid);
        assert.equal(buttons.length,kind==='dilemme'?4:2);
        if(kind==='qui-de-nous')assert.ok(!buttons.some(b=>b.label===(uid==='a'?'Alice':uid)));
        buttons[0].click();
        if(kind==='dilemme'){
          assert.equal(buttons[2].hidden,false);
          assert.equal(screen(uid).buttons.length,4);
          buttons[2].click();
        }
        if(uid==='a')assert.equal(screen(uid).buttons.length,0);
      }
      const {buttons,texts}=screen('a');
      assert.ok(texts.every(t=>typeof t==='string'&&!t.includes('undefined')));
      assert.equal(screen('Bob').buttons.length,0);
      if(i<5){
        assert.ok(!texts.includes('Classement final'));
        assert.equal(buttons[0].label,'Manche suivante');
        buttons[0].click();
      }else{
        assert.equal(buttons.length,0);
        if(kind==='red-flag')assert.equal(texts.filter(t=>t==='ça passe').length,5);
        else{
          assert.ok(texts.some(t=>t.startsWith('Victoire')));
          const index=texts.indexOf('Classement final');
          assert.ok(index>=0);
          assert.deepEqual(texts.slice(index+1),kind==='dilemme'?
            ['1. Alice · 5 points','1. Bob · 5 points','1. Camille · 5 points']:
            ['1. Alice · 10 points (+2)','2. Bob · 5 points (+1)','3. Camille · 0 point (+0)']);
        }
      }
    }
  });
}

for(const kind of ['qui-de-nous','dilemme']){
  test('Classement après une dernière manche annulée, égalité sans perte de places · '+kind,()=>{
    const texts=[];
    renderNew({kind,round:5,phase:'fin',question:'Test',options:['A','B'],score:1,
      names:['C','A','B'],scores:[1,3,3],skipped:true,result:{skipped:true},winners:['A','B']},
      (_,text)=>texts.push(text));
    assert.deepEqual(texts.slice(-3),['1. A · 3 points','1. B · 3 points','3. C · 1 point']);
    assert.ok(texts.includes('Victoire · A et B'));
  });
}

test('Dilemme sépare préférence et pronostic, conserve le brouillon uniquement pour cette manche',()=>{
  const draft={},actions=[];
  const draw=round=>{
    const nodes=[];
    renderNew({kind:'dilemme',round,phase:'vote',options:['Mer','Montagne'],received:0,score:0},
      ()=>({}),(label,click)=>{const b={label,click};nodes.push(b);return b;},cmd=>actions.push(cmd),draft);
    return nodes;
  };
  const b=draw(1);
  assert.equal(b[2].hidden,true);
  b[0].click();
  b[1].click();
  assert.deepEqual(actions,[]);
  const refreshed=draw(1);
  assert.equal(refreshed[2].hidden,false);
  refreshed[2].click();
  assert.deepEqual(actions,[{type:'vote',round:1,index:1,guess:false}]);
  assert.equal(draw(2)[2].hidden,true);
});

function redSummary(ballots){
  const results=ballots.map((totals,i)=>({
    round:i+1,portrait:'Portrait '+(i+1),totals,
    verdict:!totals?'sans verdict':totals[0]===totals[1]?'partagés':totals[0]>totals[1]?'ça passe':'red flag'
  }));
  const texts=[];
  renderNew({kind:'red-flag',phase:'fin',round:5,results},(_,text)=>texts.push(text));
  return texts;
}

test('Red Flag compare les proportions et signale les ex æquo dans les deux sens',()=>{
  const texts=redSummary([[1,2],[5,3],[3,5],[6,2],[1,3]]);
  const entries=texts.flatMap((t,i)=>t.startsWith('Le plus')?[[t,texts[i+1]]]:[]);
  assert.deepEqual(entries,[
    ['Le plus controversé · ex æquo','2 · Portrait 2'],
    ['Le plus controversé · ex æquo','3 · Portrait 3'],
    ['Le plus consensuel · ex æquo','4 · Portrait 4'],
    ['Le plus consensuel · ex æquo','5 · Portrait 5']
  ]);
});

test('Red Flag écarte les manches sans verdict, conserve les votes à égalité et évite les faux extrêmes',()=>{
  const texts=redSummary([null,[2,2],[0,3],null,null]);
  assert.equal(texts[texts.indexOf('Le plus controversé')+1],'2 · Portrait 2');
  assert.equal(texts[texts.indexOf('Le plus consensuel')+1],'3 · Portrait 3');
  for(const ballots of [[null,null,null,null,null],[[2,2],null,null,null,null],[[3,0],[0,4],null,null,null]]){
    assert.ok(!redSummary(ballots).some(t=>t.startsWith('Le plus')));
  }
});
