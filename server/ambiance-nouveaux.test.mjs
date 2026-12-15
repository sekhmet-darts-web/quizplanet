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
        assert.equal(buttons[0].label,'Manche suivante');
        buttons[0].click();
      }else{
        assert.equal(buttons.length,0);
        if(kind==='red-flag')assert.equal(texts.filter(t=>t==='ça passe').length,5);
        else assert.ok(texts.some(t=>t.startsWith('Victoire')));
      }
    }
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
