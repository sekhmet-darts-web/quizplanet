import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {tablePage} from '../tools/table.mjs'

const html=tablePage()
class Element{
  children=[]
  append(el){this.children.push(el)}
  replaceChildren(){this.children=[]}
  setAttribute(){}
  add(){}
}
for(const size of [4,10])test('Essai partagé des sept jeux à '+size+' joueurs',()=>{
  assert.doesNotMatch(html,/fetch\(|https?:\/\/|localStorage|sessionStorage/)
  const play=new Element(),home=new Element()
  const document={createElement:()=>new Element(),querySelector:s=>s==='#play'?play:home,addEventListener(){}}
  const context={document,Option:class{},scrollTo(){},clearInterval(){},setInterval(){},
    check:assert.ok,size}
  runInNewContext(html.split('<script>')[1].split('</script>')[0]+`
    for(let i=0;i<7;i++){
      menu()
      const buttons=()=>el.children.filter(e=>e.onclick)
      buttons()[i].onclick()
      n=size
      buttons()[0].onclick()
      let steps=0
      while(!['Rejouer','Nouvelle partie'].includes(buttons()[0]?.textContent)){
        check(++steps<400)
        check(!el.children.some(e=>String(e.textContent).includes('undefined')))
        buttons()[0].onclick()
      }
      check(steps>1)
    }
  `,context,{timeout:3000})
})
