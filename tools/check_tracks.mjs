// Verify the display coordinates against the stored segmentation, independently of WebGL.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const data=readFileSync('docs/labels.bin')
const code=readFileSync('docs/segmentation.js','utf8')
const api=runInNewContext(code+';({loadMasks,presentTissues,trackFor,tissueAt})',{
 extent:[260,276,469],fetch:async()=>new Response(data)
})
await api.loadMasks()
assert.equal(api.presentTissues.size,118)
let count=0
for(const id of api.presentTissues){
 const paths=api.trackFor(id)
 for(const [axis,path] of paths.entries()){
  assert(path.length)
  let level=-1
  for(const point of path){
   assert.equal(api.tissueAt(point),id)
   assert(point[axis]>level)
   level=point[axis]
   count++
  }
 }
}
console.log(count,'puntos de seguimiento verificados en tres planos')
