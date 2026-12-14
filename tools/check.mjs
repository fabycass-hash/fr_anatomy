import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const read=file=>fs.readFileSync('docs/'+file)
const report=JSON.parse(fs.readFileSync('migration.json'))
assert.equal(createHash('sha256').update(read('questions.js')).digest('hex'),report.sha256)
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','content'])vm.runInContext(read(file+'.js').toString(),ctx)
const {modules,bank,concepts,parts,systems,moduleBank,cases}=vm.runInContext('({modules,bank,concepts,parts,systems,moduleBank,cases})',ctx)
assert.equal(bank.length,report.total+8)
assert.equal(moduleBank.flat().length,bank.length)
for(const q of bank){
 assert.equal(q[3].length,4)
 assert.equal(new Set(q[3].map(s=>s.trim().toLowerCase())).size,4,q[2])
}
const names=new Set()
for(const {k} of systems){
 const glb=read('models/'+k+'.glb')
 const meta=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
 for(const node of meta.nodes)names.add(node.name)
}
for(const p of parts){assert(names.has(p.id));assert(concepts[p.c])}
const ids=new Set(parts.map(p=>p.c))
for(const [i,m] of modules.entries()){
 assert.equal(m[4].length,5)
 assert.equal(m[3].split('|').length,5)
 assert(ids.has(cases[i][0]))
 for(const group of m[4]){
  for(const id of group)assert(ids.has(id))
  assert.equal(new Set(group.map(id=>concepts[id].n)).size,group.length)
 }
}
console.log(bank.length,'preguntas,',parts.length,'piezas,',ids.size,'fichas,',modules.length*25,'lecciones')
