import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const read=file=>fs.readFileSync('docs/'+file)
const report=JSON.parse(fs.readFileSync('migration.json'))
assert.equal(createHash('sha256').update(read('questions.js')).digest('hex'),report.sha256)
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','extended','organs','pelvis','dissection','regions','system-data','hra','details','branches','anatomy','myology','regional','head14','head-zones','routes15','planes15','joints18','branches18','registration18','content','course','lessons','applied','workshops','terminology','cases25','program25','micro-exploration','exams26','seminars26','clinical27'])vm.runInContext(read(file+'.js').toString(),ctx)
const {modules,bank,concepts,parts,systems,moduleBank,cases}=vm.runInContext('({modules,bank,concepts,parts,systems,moduleBank,cases})',ctx)
assert.equal(vm.runInContext("archive26",ctx),report.total+8+modules.flatMap(m=>m[4].flat()).length+40+31+50+15+128+14+40+365)
assert.equal(moduleBank.flat().length,bank.length)
for(const q of bank){
 assert(q[3].length>=3&&q[3].length<=4)
 assert.equal(new Set(q[3].map(s=>s.trim().toLowerCase())).size,q[3].length,q[2])
}
const names=new Set()
for(const {k} of [...systems.filter(s=>!['vision','hearing'].includes(s.k)),...['Levels23','Gray23','Section23','PlexusMap23','Retina23','Muscles22','MusclesF22','IleumF','Regions21','Regions20','ThighM','Thorax18','Thyroid18','Cricoid','Nerve18','Vessels18','ChestF','LongHair','FemaleUrinary','Plexus','VascularRoutes','Mammary','Orbit','HeadRegions','HeadNervous','HeadVisceral','Myology','ExtraNerv','ExtraSkeletal','ExtraCardio','pns','vas','gyn','fem','Visceral','Cardio','Lymph','Nerv','Regions',...vm.runInContext('organFiles',ctx)].map(k=>({k}))]){
 const glb=read('models/'+k+'.glb')
 const meta=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
 for(const node of meta.nodes){names.add(node.name);names.add(k+":"+node.name)}
}
for(const p of parts){assert(names.has(p.id));assert(concepts[p.c])}
const ids=new Set(parts.map(p=>p.c))
for(const [i,m] of modules.entries()){
 assert.equal(m[4].length,5)
 assert.equal(m[3].split('|').length,5)
 if(i!==8)assert(ids.has(cases[i][0]))
 for(const group of m[4]){
  for(const id of group)assert(ids.has(id))
  assert.equal(new Set(group.map(id=>concepts[id].n)).size,group.length)
 }
}
console.log(bank.length,'preguntas,',parts.length,'piezas,',ids.size,'fichas,',vm.runInContext('route.flatMap(routeKeys).length',ctx),'lecciones')
vm.runInContext(`
const shuffle=items=>[...items]
const u={done:[]}
const norm=t=>String(t).toLowerCase()
const unique=a=>[...new Set(a)]
`,ctx)
vm.runInContext(read('game.js').toString(),ctx)
const sources25=new Set(), visualTargets=new Set()
ctx.verify=(title,deck,{lessonId})=>{
 if(lessonId.startsWith('7-c25-')){
  assert.equal(deck.length,10)
  for(const t of deck){
   const q=bank[t.i]
   assert.equal(q[8],title)
   assert.equal(q[3].length,4)
   assert(!sources25.has(q.medpix[0]))
   sources25.add(q.medpix[0])
   assert(!stems.has(q[2]))
   stems.add(q[2])
  }
  return
 }
 assert(deck.length>=10,lessonId)
 const {m}=vm.runInContext('syllabus26',ctx).get(lessonId)
 for(const t of deck){
  if(t.i!=null){
   const q=bank[t.i]
   assert.equal(q.moduleId,m)
   if(lessonId.includes('regional'))assert(vm.runInContext('extensions',ctx)[m].includes(q[8]))
   else assert.equal(q[8],title)
   if(q.context&&lessonId.includes('core'))assert.equal(q.context,modules[m][4][Number(lessonId.at(-1))])
   assert(!stems.has(q[2]),q[2])
   stems.add(q[2])
   }else{
   assert(t.ids.includes(t.id)&&ids.has(t.id))
   assert(!visualTargets.has(t.id),t.id)
   visualTargets.add(t.id)
  }
 }
}
const stems=new Set()
vm.runInContext(`start=verify
for(const m of route){
 for(const id of routeKeys(m)){
  if(!allowed(m,id))throw Error(id)
  pathLesson(m,id)
  u.done.push(id)
 }
}`,ctx)
assert.equal(sources25.size,250)
assert.equal(visualTargets.size,70)
const normalizeStem=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()
assert.equal(stems.size,870)
const examPool=vm.runInContext('test26',ctx)
const allocated=new Set([...stems].map(normalizeStem))
assert(examPool.length>3967)
for(const q of examPool){
 assert(!allocated.has(normalizeStem(q[2])),q[2])
 if(q.station)assert(ids.has(q.target)&&q.context.includes(q.target)&&concepts[q.target].n===q[3][0])
}
console.log(examPool.length,'preguntas de Test sin cruces con el recorrido')
assert.equal(new Set([...stems].map(normalizeStem)).size,stems.size)
console.log(stems.size,'enunciados escritos distintos en las lecciones')
assert.equal(read('visible.bin').length,469*260*276)
assert.equal(new Set(parts.map(p=>p.id)).size,parts.length)
for(const c of concepts)assert(c.d&&!c.d.startsWith('Human Reference Atlas ·'),c.n)
for(const file of ['osteology','organrefs','landmarks'])vm.runInContext(read(file+'.js').toString(),ctx)
const {zoneSets,organGroups,applied,skinTargets,regionIds}=vm.runInContext('({zoneSets,organGroups,applied,skinTargets,regionIds})',ctx)
for(const group of [...zoneSets,...organGroups])for(const id of group.ids)assert(ids.has(id),group.name)
for(const [n] of skinTargets)assert(ids.has(regionIds[n]),n)
for(const q of applied){
 assert.equal(concepts[q.target].n,q[3][0])
 assert(q.context.includes(q.target))
 assert(q.context.every(i=>ids.has(i)))
}
console.log(zoneSets.length,'territorios,',organGroups.length,'despieces,',applied.length,'casos de aplicación')
const {gunzipSync}=await import('node:zlib')
for(let i=0;i<59;i++)assert.equal(gunzipSync(read('axial/'+i+'.bin')).length,520*552*Math.min(8,469-i*8))
const marks=vm.runInContext(read('ct-labels.js').toString()+';ctLabels',ctx)
for(const [z,x,y,n] of marks)assert(z>=0&&z<469&&x>=0&&x<260&&y>=0&&y<276&&n)
console.log(marks.length,'referencias en',new Set(marks.map(m=>m[0])).size,'niveles axiales')
vm.runInContext(read('segmentation.js').toString(),ctx)
const labels=vm.runInContext('tissueNames',ctx),runs=read('labels.bin'),classes=new Set(),slices=new Set()
let offset=0
for(let j=0;j<runs.length;j+=3){
 const size=runs.readUInt16LE(j),id=runs[j+2]
 assert(size>0)
 if(id){
  assert(labels[id])
  classes.add(id)
  for(let k=Math.floor(offset/71760);k<=Math.floor((offset+size-1)/71760);k++)slices.add(k)
 }
 offset+=size
}
assert.equal(offset,469*260*276)
assert.equal(classes.size,155)
assert.equal(slices.size,464)
console.log(classes.size,'etiquetas de segmentación en',slices.size,'cortes')
assert.equal(concepts[128].s,'vision')
assert.equal(concepts[104].s,'hearing')
assert.equal(vm.runInContext('extensions[2].length',ctx),15)
const entries=vm.runInContext('journeys',ctx)
assert.equal(entries.length,8)
const reachable=new Set()
function visit(n,path){
 assert(n&&!path.includes(n.id))
 reachable.add(n.id)
 for(const key of n.childrenIds)visit(ctx.MICRO_TREE[key],[...path,n.id])
}
for(const [key] of entries){
 assert(ctx.getMicroChildren(key).length)
 visit(ctx.MICRO_TREE[key],[])
}
for(const n of Object.values(ctx.MICRO_TREE)){
 if(n.level===1)assert.equal(n.modelType,n.childrenIds.length?'existing-glb':'none')
 if(n.level>1)assert(reachable.has(n.id),n.name)
}
for(const id of ['actin','myosin','matrix','gas','transmitter','filter','enterocyte','melanocyte'])assert(reachable.has(id))
vm.runInContext(read('bodyparts9.js').toString(),ctx)
const raw=Buffer.from(vm.runInContext('bpPacked',ctx),'base64')
for(const [id,type,start,n,m] of Object.values(vm.runInContext('bpSurfaces',ctx)).flat()){
 assert(start+18*n+2*m<=raw.length,id)
 for(let i=0;i<m;i++)assert(raw.readUInt16LE(start+18*n+i*2)<n,id)
}
console.log('8 rutas, '+(reachable.size-8)+' escenas interiores')
const study=vm.runInContext('({course,studyScene,studyPeers,skeletonIds,illustrated})',ctx)
assert.equal(study.course.length,40)
assert.equal(study.illustrated[15][3][0],'Proximal y distal')
assert.equal(study.illustrated[19][3][0],'Distal y proximal')
for(const [unit,c] of study.course.entries()){
 const group=modules[Math.floor(unit/5)][4][unit%5]
 for(const i of [...c.quiz,c.clinical]){
  const q=bank[i],id=q.target
  assert.equal(q[3][0],concepts[id].n)
  assert.equal(q[3].length,4)
  const scene=study.studyScene(id,group,unit)
  assert(scene.includes(id)&&scene.every(x=>ids.has(x)))
  assert.equal(scene.length,new Set(scene).size)
  for(const answer of q[3])assert(scene.some(x=>concepts[x].n===answer),answer)
  if(concepts[id].s==='esq')assert.equal(scene.length,study.skeletonIds.length)
  if(id===61)assert(scene.includes(356)&&scene.includes(295)&&scene.every(x=>concepts[x].s==='ner'))
 }
 assert.equal(bank[c.reason].context,group)
}
console.log('40 unidades con opciones presentes en la escena y claves compatibles')
vm.runInContext(read('language27.js').toString(),ctx)
const finalDecks=vm.runInContext("routeKeys(7).slice(-3).map(id=>syllabus26.get(id).deck)",ctx)
for(const deck of finalDecks){
 assert.equal(deck.length,10)
 for(const {i} of deck){
  const q=bank[i]
  assert.equal(new Set(q.en[3]).size,4)
  assert(q.en[4]&&q.en[2].includes('?')&&q[9].match(/\d\.\d\d\.\d\.\d\d\d$/))
 }
}
console.log('30 preguntas finales con clave bilingüe y referencia curricular')
