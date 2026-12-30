import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const read=file=>fs.readFileSync('docs/'+file)
const report=JSON.parse(fs.readFileSync('migration.json'))
assert.equal(createHash('sha256').update(read('questions.js')).digest('hex'),report.sha256)
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','extended','organs','pelvis','dissection','regions','system-data','hra','details','branches','anatomy','myology','regional','head14','head-zones','routes15','planes15','joints18','branches18','registration18','content','course','lessons','applied','workshops','terminology','cases25','program25'])vm.runInContext(read(file+'.js').toString(),ctx)
const {bank,concepts}=vm.runInContext('({bank,concepts})',ctx)
const rows=[]
const record26=(...row)=>rows.push(row)
const clean26=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const prompts26=new Set(bank.map(q=>clean26(q[2])))
const attributes26=['Origen','Inserción','Inervación','Acción','Terminología latina']
const region=c=>c.g.replace('Miología · ','').split(' (')[0]
const area=c=>region(c).split(':')[0].replace(/Tórax|Abdomen|Pelvis|Dorso/,'Tronco').replace(/Cabeza|Cuello/,'Cabeza y cuello')
const fields26=concepts.map(c=>Object.fromEntries(c.f||[]))
for(const [k,label] of attributes26.entries()){
 const pool=concepts.map((c,i)=>({c,value:fields26[i][label]})).filter(({value,c})=>
  value&&value.length>2&&value.length<170&&!/^(?:—|sin datos|variable|ver |según|no se)/i.test(value)&&
  (k===4||c.s==='mus'||c.s==='Myology'))
 const byValue=new Map()
 for(const item of pool){
  const key=clean26(item.value)
  byValue.set(key,(byValue.get(key)||0)+1)
 }
 for(const {c,value} of pool){
  const latin=k===4
  const stem=latin?'¿Qué estructura corresponde al término «'+value+'»?':
    ['¿Dónde se origina','¿Dónde se inserta','¿Qué inervación motora recibe','¿Qué acción realiza'][k]+' la estructura «'+c.n+'»?'
  if(prompts26.has(clean26(stem))||latin&&(byValue.get(clean26(value))!==1||clean26(value)===clean26(c.n)))continue
  const key=latin?c.n:value
  const choices=[key]
  const related=pool.filter(x=>area(x.c)===area(c)&&x.c.n!==c.n).sort((a,b)=>Number(region(b.c)===region(c))-Number(region(a.c)===region(c)))
  for(const x of [...related.filter(x=>x.c.g===c.g),...related]){
   const alt=latin?x.c.n:x.value
   if(choices.some(a=>clean26(a).includes(clean26(alt))||clean26(alt).includes(clean26(a))))continue
   if(!latin){
    // Avoid alternative formulations of the same functional or segmental answer.
    const words=clean26(alt).split(' ').filter(w=>w.length>3||/\d/.test(w))
    if(words.some(w=>!['nervio','ramos','anterior','posterior','medial','lateral'].includes(w)&&clean26(key).split(' ').includes(w)))continue
    if(k===2&&/facial|trig[eé]mino|mandibular|accesorio|hipogloso|ulnar|cubital|radial|mediano|tibial|fibular|femoral/i.test(key)&&
      clean26(key).split(' ').some(w=>/^(facial|trigemino|mandibular|accesorio|hipogloso|ulnar|cubital|radial|mediano|tibial|fibular|femoral)$/.test(w)&&clean26(alt).includes(w)))continue
    if(k===2&&clean26(key).split(' ').some(w=>/^[ctls]\d/.test(w)&&clean26(alt).includes(w)))continue
   }
   choices.push(alt)
   if(choices.length===4)break
  }
  if(choices.length!==4)continue
  prompts26.add(clean26(stem))
  record26(2,latin?'Terminología muscular':'Miología aplicada',c.g,stem,choices,
   c.n+' · '+label+' · '+value+'. '+(latin?'':c.f.filter(([a])=>a!==label&&attributes26.includes(a)).slice(0,2).map(a=>a.join(' · ')).join('. ')),k<2?2:3,'Atlas · Miología')
 }
}
fs.writeFileSync('docs/exams26.js','const muscleExams26='+JSON.stringify(rows)+'\n')
