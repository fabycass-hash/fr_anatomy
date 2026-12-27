import assert from "node:assert/strict"
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','extended','organs','pelvis','dissection','regions','system-data','hra','details','branches','anatomy','myology','regional','head14','head-zones','routes15','planes15','joints18','branches18','registration18','content','osteology','organrefs'])vm.runInContext(fs.readFileSync('docs/'+file+'.js','utf8'),ctx)
const {parts,concepts,osteology,organrefs}=vm.runInContext('({parts,concepts,osteology,organrefs})',ctx)
const {zoneSets:z,organGroups:o}=vm.runInContext('({zoneSets,organGroups})',ctx)
vm.runInContext("const nameOf=i=>concepts[i].n, norm=x=>x.toLowerCase(),shuffle=x=>x.slice()",ctx)
for(const f of ['landmarks','study'])vm.runInContext(fs.readFileSync('docs/'+f+'.js','utf8'),ctx)
const models=vm.runInContext('studyCatalog()',ctx)
vm.runInContext("studyModels=studyCatalog()",ctx)
const files=new Map()
function members(k){
 if(!files.has(k)){
  const b=fs.readFileSync('docs/models/'+k+'.glb')
  const {nodes}=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
  files.set(k,new Set(nodes.flatMap(n=>[n.name,k+':'+n.name])))
 }
 return files.get(k)
}
let total=0
for(const [j,m] of models.entries()){
 const targets=ctx.studyTargets(m)
 total+=targets.length
 const keys=ctx.filesFor(m.layers,m.female)
 const missing=m.marks||keys.includes("Osteology")?[]:m.ids.filter(i=>!parts.some(p=>p.c===i&&(!m.side||!p.sd||p.sd===m.side)&&keys.some(k=>members(k).has(p.id))))
 const dup=targets.filter((x,k)=>targets.findIndex(a=>a.name===x.name)!==k)
 assert.deepEqual(missing.length,0,m.title+' '+missing)
 assert.equal(dup.length,0,m.title)
 for(const t of targets){
  const options=ctx.studyOptions(t,targets)
  assert(options.includes(t.name)&&options.length>=2&&options.length<=4,m.title+' '+t.name)
  assert.equal(new Set(options).size,options.length)
  if(t.mark){
   const key=organrefs[t.id]?'OrganRefs':'Osteology'
   const sd=Object.keys(t.mark.points)[0]
   assert(members(key).has('Bone'+t.id+sd),m.title+' '+sd)
  }
 }
 console.log([j,m.title,targets.length].join('\t'))
}
console.log(models.length,total)
