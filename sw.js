const version='fr-atlas-v3'
const shell='./ index.html manifest.json logo.svg icon.png font.woff2 visual.css ui.css icons.js questions.js atlas-data.js extended.js organs.js dissection.js scene.min.js owner.js visual.js reader.js pathology.js content.js course.js lessons.js app.js atlas.js game.js community.js cloud.js start.js models/esq.glb CREDITS.txt'.split(' ')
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
  await c.addAll([...["plates/409.jpg", "plates/110.jpg", "plates/414.jpg", "plates/416.jpg", "plates/108.jpg", "plates/403.jpg", "plates/424.jpg", "plates/412.jpg", "plates/107.jpg", "plates/109.jpg", "plates/411.jpg", "plates/415.jpg"],'volume.js','lab-media.js','atlas-media.js','pdf.js',...[...new Set(e.data.keys.concat(e.data.keys.length>=11?["Ligaments_Knee_L", "Biliary_Tree", "Kidney_L", "Nerves_of_Eye_L", "Eye_L", "Lung", "Heart", "Spleen", "Pancreas", "Urinary_Bladder", "Liver", "Gallbladder", "Muscles_Eye_L", "Small_Intestine", "Thymus", "Ducts_of_Pancreas", "Knee_L"]:[]))].flatMap(k=>({ner:["ner","pns"],car:["car","vas"],rep:["rep","gyn"],teg:["teg","fem"]}[k]||[k])).filter(k=>/^[a-zA-Z_]+$/.test(k)).map(k=>'models/'+k+'.glb')])
  e.ports[0].postMessage(true)
 }catch{e.ports[0].postMessage(false)}
})())
