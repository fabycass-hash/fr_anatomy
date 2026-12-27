// Enumerate active sources in both complete body views, before skin occlusion.
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','extended','organs','pelvis','dissection','regions','system-data','hra','details','branches','anatomy','myology','regional','head14','head-zones','routes15','planes15','joints18','branches18','registration18','content','osteology','organrefs'])vm.runInContext(fs.readFileSync('docs/'+file+'.js','utf8'),ctx)
const {parts,concepts,osteology,organrefs}=vm.runInContext('({parts,concepts,osteology,organrefs})',ctx)
const input=process.argv[2]
const rows=JSON.parse(fs.readFileSync(input+'/index.json'))
const atlas=fs.readFileSync('docs/atlas.js','utf8')
vm.runInContext('const u={},layers=ANAT_DATA.systems.map(o=>o.k),organ=null,zone=null;'+atlas.slice(atlas.indexOf('function visibleIds'),atlas.indexOf('function zoneAllows')),ctx)
const result={}
for(const female of [false,true]){
 const {files,visible,source}=vm.runInContext('u.female='+female+';({files:filesFor(layers,u.female),visible:visibleIds(),source:routeSources})',ctx)
 const ids=new Set(parts.filter(p=>visible.includes(p.c)).map(p=>p.id))
 const map=new Map()
 rows.forEach(({file,key},i)=>{
  const name=file.slice(0,-4)
  if(!ids.has(key)||!files.includes(name)||name==='car'&&source[key])return
  const priority=['ChestF','ThighM','Plexus18','JointBones','Muscles22','MusclesF22','IleumF','Regions21','Regions20','Thorax18','VascularRoutes'].includes(name)
  if(!map.has(key)||priority)map.set(key,i)
 })
 result[female?'F':'M']=[...map.values()]
}
fs.writeFileSync(input+'/assembled.json',JSON.stringify(result))
