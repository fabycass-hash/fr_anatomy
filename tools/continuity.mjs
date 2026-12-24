// Measure two-sided vertex-to-surface proximity on the registered sources.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','extended','organs','pelvis','dissection','regions','system-data','hra','details','branches','anatomy','myology','regional','head14','head-zones','routes15','planes15','joints18','branches18','registration18','content','osteology','organrefs'])vm.runInContext(fs.readFileSync('docs/'+file+'.js','utf8'),ctx)
const {parts,concepts,osteology,organrefs}=vm.runInContext('({parts,concepts,osteology,organrefs})',ctx)
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const byName=new Map(parts.map(p=>[p.id,p]))
// Two-sided vertex to triangle proximity, not a test of luminal patency.
const geometry=new Map()
for(const key of ['VascularRoutes','vas','Cardio','Nerv','pns','Plexus','FemaleUrinary','Mammary','ChestF','ExtraCardio','Vessels18','Thorax18','art','esq','Cricoid','Thyroid18','Visceral','JointBones','Plexus18','Regions20']){
 const bytes=fs.readFileSync('docs/models/'+key+'.glb')
 const g=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 g.scene.updateMatrixWorld()
 g.scene.traverse(o=>{
  if(!o.isMesh)return
  let parent=o
  while(parent&&!byName.has(parent.name))parent=parent.parent
  if(!parent)return
  const geo=o.geometry
  const pts=Array.from({length:geo.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(geo.attributes.position,i).applyMatrix4(o.matrixWorld).multiplyScalar(1000))
  geometry.set(parent.name,{pts,idx:geo.index.array,box:new T.Box3().setFromPoints(pts)})
 })
}
function gap(a,b,best){
 const v=new T.Vector3(),triangle=new T.Triangle(),box=new T.Box3()
 const subset=a.pts.filter(p=>b.box.distanceToPoint(p)<best)
 for(let i=0;i<b.idx.length;i+=3){
  triangle.set(b.pts[b.idx[i]],b.pts[b.idx[i+1]],b.pts[b.idx[i+2]])
  box.makeEmpty().expandByPoint(triangle.a).expandByPoint(triangle.b).expandByPoint(triangle.c)
  for(const p of subset){
   if(box.distanceToPoint(p)>=best)continue
   best=Math.min(best,triangle.closestPointToPoint(p,v).distanceTo(p))
  }
 }
 return best
}
const {divisions,mammaryIds,breastPlanes}=vm.runInContext('({divisions,mammaryIds,breastPlanes})',ctx)
const pairs=[[219,49],[475,49],[49,486],[475,579],[579,581],[474,578],[578,580],[580,582],[580,584],[90,586],[586,588],[588,590],[590,592],[592,594],[565,566],[565,567],[981,560],[981,562],[543,545],[543,249],[mammaryIds[2],mammaryIds[3]],[breastPlanes[3],467]]
for(let i=0;i<3;i++)pairs.push([977,978+i],[978+i,divisions[2*i]],[978+i,divisions[2*i+1]],[divisions[2*i+1],981])
const {branchesByName,cricoid,thyroidIds}=vm.runInContext('({branchesByName,cricoid,thyroidIds})',ctx)
pairs.push([branchesByName['Superior epigastric veins'],1395],[branchesByName['Musculophrenic veins'],1395],[1395,49],[474,1392],[1392,1393],[1392,1394],[thyroidIds[0],thyroidIds[1]])
for(const name of ['Menisco medial','Menisco lateral','Ligamento cruzado anterior','Ligamento cruzado posterior']){
 const joint=concepts.findIndex(c=>c.s==='art'&&c.n===name)
 pairs.push([joint,515],[joint,129])
}
const output=['Lado\tDesde\tHasta\tDistancia_muestreada_mm']
for(const side of ['D','I']){
 const find=c=>geometry.get(parts.find(p=>p.c===c&&(!p.sd||p.sd===side))?.id)
 for(const [a,b] of [...pairs,[545,544]]){
  if(a===545&&side==='I')continue
  const A=find(a),B=find(b)
  assert(A&&B,a+' '+b+' '+side)
  let d=A.pts[0].distanceTo(B.pts[0])
  for(const p of A.pts)if(B.box.distanceToPoint(p)<d)for(const q of B.pts)d=Math.min(d,p.distanceTo(q))
  d=gap(B,A,gap(A,B,d))
  output.push([a===545?'—':side,concepts[a].n,concepts[b].n,d.toFixed(3)].join('\t'))
  if(b===981||a===981||a===1395||a===475||a===474||a===219||a===545)assert(d<1,a+' '+b+' '+d)
 }
}
fs.writeFileSync('continuity.tsv',output.join('\n')+'\n')
