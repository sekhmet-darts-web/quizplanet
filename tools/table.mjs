import {bank,difficulty} from '../js/questions-v2.js'
import {activeIds} from '../js/question-catalog.js'
import {reviews} from '../js/question-review.js'
import {situations,repliques} from '../server/a-cote-cartes.mjs'
import {questions} from '../server/qui-de-nous.mjs'
import {inspirations} from '../server/grand-bluff.mjs'
import {talents,quirks} from '../server/red-flag.mjs'
import {dilemmes} from '../server/dilemme.mjs'
import {readFileSync} from 'node:fs'
const quiz=[1,2,3].flatMap(level=>activeIds.filter(i=>reviews[i]?.status==='verified'&&Math.max(1,Math.min(3,difficulty[i]-1))===level).slice(-20).map(i=>[...bank[i],reviews[i].explanation,level]))
const data={quiz,situations:situations.slice(-20),repliques:repliques.slice(-150),questions:questions.slice(-25),inspirations:inspirations.slice(-25),talents:talents.slice(-25),quirks:quirks.slice(-25),dilemmes:dilemmes.slice(-25)}
export function tablePage(){
  const template=readFileSync(new URL('./table.html',import.meta.url),'utf8')
  return template.replace('DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
}
