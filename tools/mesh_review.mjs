// Run after audit_geometry.mjs. Coordinates in the assembled frame, not the exploded view.
import fs from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const rows=fs.readFileSync('geometry.tsv','utf8').trimEnd().split('\n').slice(1).map(r=>r.split('\t'))
const out=process.argv[2]||'/tmp/frmesh'
fs.mkdirSync(out,{recursive:true})
const results=[]
for(const file of new Set(rows.map(r=>r[0]))){
 const data=fs.readFileSync('docs/models/'+file)
 const g=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const meta=rows.filter(r=>r[0]===file)
 g.scene.updateMatrixWorld()
 let k=0
 g.scene.traverse(o=>{
  if(!o.isMesh)return
  const [,key,s,n,side,count]=meta[k++]
  const pos=o.geometry.attributes.position,index=o.geometry.index
  if(+count!==pos.count)throw Error(file)
  const points=new Float32Array(pos.count*3),v=new T.Vector3()
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   if(['fem.glb','SkinPreview.glb'].includes(file))v.add(new T.Vector3(.004,.77,.139))
   v.multiplyScalar(1000).toArray(points,3*i)
  }
  const id=results.length
  fs.writeFileSync(out+'/'+id+'.p',points)
  fs.writeFileSync(out+'/'+id+'.i',Uint32Array.from(index?.array||points.subarray(0,pos.count).map((_,i)=>i)))
  results.push({file,key,s,n,side})
 })
 if(k!==meta.length)throw Error(file)
}
fs.writeFileSync(out+'/index.json',JSON.stringify(results))
