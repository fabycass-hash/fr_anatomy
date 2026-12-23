// Decode the same compressed GLBs as the viewer. Report the world-space AABB, not a clinical length.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['questions','atlas-data','extended','organs','pelvis','dissection','regions','system-data','hra','details','branches','anatomy','myology','regional','head14','head-zones','routes15','planes15','content','osteology','organrefs'])vm.runInContext(fs.readFileSync('docs/'+file+'.js','utf8'),ctx)
const {parts,concepts,osteology,organrefs}=vm.runInContext('({parts,concepts,osteology,organrefs})',ctx)
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(parts))
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const buf=fs.readFileSync('docs/models/mus.glb')
const g=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
g.scene.updateMatrixWorld()
const result={}
g.scene.traverse(o=>{
 if(!o.isMesh)return
 let p=o
 while(p&&!parts.some(m=>m.id===p.name))p=p.parent
 if(!p||![68,467,18,348].includes(parts.find(m=>m.id===p.name).c))return
 const geo=o.geometry.clone();geo.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:geo.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld).toArray()).flat(),3))
 result[p.name]={v:Array.from(geo.attributes.position.array),f:Array.from(geo.index.array)}
})
fs.writeFileSync(process.argv[2],JSON.stringify(result))
