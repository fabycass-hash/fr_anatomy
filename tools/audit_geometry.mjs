// Decode the same compressed GLBs as the viewer. Report the world-space AABB, not a clinical length.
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
const rows=[],ids=new Set(),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const byName=new Map(parts.map(p=>[p.id,p]))
const files=fs.readdirSync('docs/models').filter(f=>f.endsWith('.glb')).sort()
let vertices=0
for(const file of files){
 const key=file.slice(0,-4)
 const buf=fs.readFileSync('docs/models/'+file)
 const g=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
 g.scene.updateMatrixWorld(true)
 g.scene.traverse(o=>{
  if(!o.isMesh)return
  const pos=o.geometry.attributes.position,idx=o.geometry.index
  const box=new T.Box3(),v=new T.Vector3()
  assert(pos.count>=3)
  for(let j=0;j<pos.count;j++){
   v.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld)
   assert(Number.isFinite(v.x+v.y+v.z),file)
   box.expandByPoint(v)
  }
  vertices+=pos.count
  if(idx)for(let j=0;j<idx.count;j++)assert(idx.getX(j)<pos.count,file)
  const size=box.getSize(v).multiplyScalar(1000).toArray()
  assert(Math.max(...size)>0,file)
  let part
  if(key==='Osteology'||key==='OrganRefs'){
   const [,id,sd]=/^Bone(\d+)([DI]?)$/.exec(o.name)
   part=parts.find(p=>p.c===+id&&(p.sd||'')===sd)
   for(const r of Object.values((key==='Osteology'?osteology:organrefs)[id])){
    const coord=r.points[sd]
    if(coord)assert(box.distanceToPoint(new T.Vector3(...coord[0]))<.01,r.name)
   }
  }else{
   for(let p=o;p&&!part;p=p.parent)part=byName.get(key+':'+p.name)||byName.get(p.name)
   if(part)ids.add(part.id)
  }
  assert(part,file+' '+o.name)
  const c=concepts[part.c]
  rows.push([file,part.id,c.s,c.n,part.sd,pos.count,...size.map(x=>x.toFixed(2))])
 })
}
const missing=parts.filter(p=>!ids.has(p.id))
assert.equal(missing.length,0,JSON.stringify(missing.slice(0,3)))
fs.writeFileSync('geometry.tsv','Archivo\tPieza\tSistema\tNombre\tLado\tVértices\tX_mm_modelo\tY_mm_modelo\tZ_mm_modelo\n'+rows.map(r=>r.join('\t')).join('\n')+'\n')
console.log({files:files.length,meshes:rows.length,vertices,ids:ids.size})
vm.runInContext("const norm=s=>String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()",ctx)
vm.runInContext(fs.readFileSync('docs/landmarks.js','utf8'),ctx)
const {boneRows,regionalGuide}=vm.runInContext('({boneRows,regionalGuide})',ctx)
const refs=[]
for(const [id,landmarks] of Object.entries(boneRows)){
 for(const r of landmarks){
  for(const [sd,[point,direction]] of Object.entries(r.points)){
   assert(parts.some(p=>p.c===Number(id)&&(p.sd||'')===sd),id)
   assert([...point,...direction].every(Number.isFinite))
   assert(Math.hypot(...direction)>0)
  }
  refs.push([concepts[id].n,r.name,r.manual?'Región aproximada':r.other?'Contacto estimado':'Z-Anatomy',Object.keys(r.points).join(' / '),r.latin||'—'])
 }
}
for(const [name,id] of regionalGuide)refs.push([concepts[id].n,name,'Guía sin marcador','','—'])
fs.writeFileSync('references.tsv','Estructura\tReferencia\tTipo\tLados\tLatín\n'+refs.map(r=>r.join('\t')).join('\n')+'\n')
// Validate that the viewer can fetch each indexed mesh from the selected regional files.
const filesByPart=new Map(rows.filter(([file])=>!['JointBones.glb','Plexus18.glb','ThighM.glb','ChestF.glb','LongHair.glb','FemaleUrinary.glb','VascularRoutes.glb','SkinPreview.glb','Osteology.glb','OrganRefs.glb'].includes(file)).map(([file,id])=>[id,file.slice(0,-4)]))
const {zoneSets,filesFor}=vm.runInContext('({zoneSets,filesFor})',ctx)
for(const z of zoneSets){
 const keys=filesFor(z.files||[z.s],!!z.female)
 for(const id of z.ids){
  const matches=parts.filter(p=>p.c===id&&(!z.side||!p.sd||z.side===p.sd))
  assert(matches.length,z.name+' '+id)
  if(z.female||keys.includes('Osteology')||keys.includes('OrganRefs')){for(const p of matches)assert(rows.some(r=>r[1]===p.id&&keys.includes(r[0].slice(0,-4))),z.name+' '+p.id)}else for(const p of matches)assert(keys.includes(filesByPart.get(p.id)),z.name+' '+p.id)
 }
}
console.log('Territorios verificados:',zoneSets.length)
// Regression limits for this registered specimen only, not population norms.
for(const [file,id,,,,,x,y,z] of rows){
 if(file==='Mammary.glb'&&/^(Fat|Superficial|Loose|PectoralFascia)/.test(id)){
  assert(+z<65&&+x>90&&+y>95,'Comprobar límite lateral de '+id)
 }
 if(file==='FemaleUrinary.glb'&&id==='FMA19667')assert(+y>30&&+y<45&&+z<20,'Revisar trayecto uretral')
}
