import test from 'node:test';
import assert from 'node:assert/strict';
import {wordDeck} from './comptoir-words.mjs';
import {startRound} from './comptoir.mjs';
import {RoomStore} from './room-store.mjs';
import {comptoirRooms} from './comptoir-rooms.mjs';

const players=['a','b','c','d'].map(uid=>({uid,name:uid}));
test('62 paires jouables et 124 mots distincts par cycle, sans répétition à la frontière',()=>{
  const deck=wordDeck();
  let last;
  for(let cycle=0;cycle<3;cycle++){
    const words=new Set();
    for(let i=0;i<62;i++){
      const pair=deck.peek();
      assert.notDeepEqual(pair,last);
      assert.deepEqual(pair,deck.peek());
      const round=startRound(players,pair,0);
      assert.deepEqual(new Set(round.seats.map(s=>s.card.word)),new Set([...pair,null]));
      for(const word of pair)words.add(word.trim().normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('fr'));
      last=pair;
      deck.consume();
    }
    assert.equal(words.size,124);
  }
});

test('la copie obtenue avant validation ne permet pas de modifier le paquet',()=>{
  const deck=wordDeck();
  const copy=deck.peek();
  copy[0]='mot modifié';
  assert.notDeepEqual(copy,deck.peek());
  deck.consume();
  assert.throws(()=>deck.consume());
});

test('62 tables sans fournisseur externe, démarrages refusés et cartes privées',()=>{
  const store=new RoomStore();
  const api=comptoirRooms({store,access:{ownerUid:'owner',venueId:'alpha'}});
  const seen=new Set();
  for(let i=0;i<62;i++){
    const host='host'+i;
    const {code}=api.create(host,'Alice',true);
    if(i===17)assert.throws(()=>api.act(code,host,{type:'start'},true));
    for(const name of ['B','C','D'])api.act(code,name,{type:'join',name},true);
    api.act(code,host,{type:'start',pair:['bidon','invalide']},true);
    const publicView=api.display(code);
    assert.deepEqual(Object.keys(publicView).sort(),['deadline','names','out','phase','roundNumber','speaker']);
    for(const uid of [host,'B','C','D']){
      const {word}=api.read(code,uid,true);
      if(word!==null)seen.add(word);
    }
  }
  assert.equal(seen.size,124);
  assert.ok(!seen.has('bidon'));
});
