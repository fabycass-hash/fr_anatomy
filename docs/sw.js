const version='fr-atlas-v2.1'
const shell='./ index.html manifest.json logo.svg icon.png font.woff2 visual.css ui.css icons.js questions.js atlas-data.js extended.js scene.min.js owner.js visual.js reader.js pathology.js content.js course.js app.js atlas.js game.js community.js cloud.js start.js models/esq.glb CREDITS.txt'.split(' ')
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('fr-atlas-')&&k!==version)await caches.delete(k)
 await clients.claim()
})())
self.onfetch=e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(registration.scope))return
 e.respondWith((async()=>{
  const c=await caches.open(version),saved=await c.match(r,{ignoreSearch:true})
  if(saved)return saved
  const res=await fetch(r)
  if(res.ok&&res.status===200)await c.put(r,res.clone()).catch(()=>{})
  return res
 })())
}
self.onmessage=e=>e.waitUntil((async()=>{
 try{
  const c=await caches.open(version)
  await c.addAll(['volume.js','lab-media.js','atlas-media.js','pdf.js',...e.data.keys.flatMap(k=>({ner:["ner","pns"],car:["car","vas"],rep:["rep","gyn"],teg:["teg","fem"]}[k]||[k])).filter(k=>/^[a-z]{3}$/.test(k)).map(k=>'models/'+k+'.glb')])
  e.ports[0].postMessage(true)
 }catch{e.ports[0].postMessage(false)}
})())
