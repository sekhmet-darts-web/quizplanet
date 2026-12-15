import test from 'node:test';
import assert from 'node:assert/strict';
import {themeEditor} from '../js/theme-editor.mjs';
import {barTheme,parseBarTheme} from './bar-theme.mjs';

function editor(){
  const nodes=[],css={},venue={},city={};
  const page={
    documentElement:{style:{setProperty(key,value){css[key]=value}},dataset:{}},
    defaultView:{navigator:{}},
    querySelectorAll(selector){
      return {'span[data-venue]':[venue],'span[data-city]':[city]}[selector];
    },
    createElement(tag){
      const node={tag,append(){},focus(){},select(){this.selected=true}};
      nodes.push(node);
      return node;
    }
  };
  themeEditor({ownerDocument:page,append(){},replaceChildren(){}});
  const [reset,copy]=nodes.filter(n=>n.tag==='button');
  const json=nodes.find(n=>n.tag==='textarea');
  function edit(name,value){
    const node=nodes.find(n=>n.name===name);
    node[node.type==='checkbox'?'checked':'value']=value;
    node.oninput();
  }
  return {reset,copy,json,edit,css,page,venue,city};
}

test('Aperçu local, configuration serveur et réinitialisation',()=>{
  const {reset,json,edit,css,page,venue,city}=editor();
  assert.deepEqual(JSON.parse(json.value),barTheme());
  edit('name','  Le <Bistrot> & Cie  ');
  edit('city','Nantes');
  edit('gold','#eeeeee');
  edit('egypt',false);
  assert.equal(venue.textContent,'Le <Bistrot> & Cie');
  assert.equal(city.textContent,'Nantes');
  assert.deepEqual(css,{'--bg':'#081921','--panel':'#102B34','--gold':'#EEEEEE','--jade':'#71DBCB'});
  assert.equal(page.documentElement.dataset.egypt,'false');
  assert.deepEqual(parseBarTheme(json.value),{...barTheme(),name:venue.textContent,city:'Nantes',gold:'#EEEEEE',egypt:false});
  reset.onclick();
  assert.equal(page.documentElement.dataset.egypt,'true');
  assert.deepEqual(parseBarTheme(json.value),barTheme());
});

test('Les champs invalides bloquent la copie et préservent les dernières couleurs lisibles',()=>{
  const {reset,json,edit,copy,css}=editor();
  for(const [field,value] of [['name',' '],['city','a'.repeat(81)],['panel','#FFFFFF'],
    ['jade','#333333'],['background','#656565'],['gold','red']]){
    reset.onclick();
    edit(field,value);
    assert.equal(copy.disabled,true);
    assert.equal(json.value,'');
    assert.equal(css['--panel'],'#102B34');
  }
});

test('Copie explicite et sélection manuelle si le presse-papiers est indisponible',async()=>{
  const {copy,json,page}=editor();
  await copy.onclick();
  assert.equal(json.selected,true);
  let result;
  page.defaultView.navigator.clipboard={writeText(value){result=value}};
  await copy.onclick();
  assert.equal(result,json.value);
});
