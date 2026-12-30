const version="fr-atlas-v27-clinica"
const shell='./ privacy.html terms.html index.html edicion9.html edicion10.html edicion11.html edicion12.html edicion13.html edicion14.html edicion15.html edicion17.html edicion19.html edicion21.html edicion22.html edicion23.html edicion24.html edicion25.html edicion26.html edicion27.html manifest.json logo.svg icon.png font.woff2 visual.css ui.css icons.js questions.js atlas-data.js extended.js organs.js pelvis.js dissection.js regions.js system-data.js hra.js details.js branches.js anatomy.js myology.js regional.js head14.js head-zones.js routes15.js planes15.js scene.min.js owner.js visual.js reader.js pathology.js joints18.js branches18.js registration18.js content.js course.js lessons.js applied.js workshops.js terminology.js cases25.js program25.js exams26.js seminars26.js ct-labels.js segmentation.js sections.js app.js micro-exploration.js bodyparts9.js immersive.js acetylcholine.js atomic.js proteins.js micro-viewers.js history.js organrefs.js osteology.js landmarks.js atlas.js study.js study.css game.js community.js cloud.js clinical27.js access27.js language27.js start.js models/esq.glb CREDITS.txt'.split(' ')
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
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
  const res=await fetch(r,{cache:'reload'})
  if(res.ok&&res.status===200)await c.put(r,res.clone()).catch(()=>{})
  return res
 })())
}
self.onmessage=e=>e.waitUntil((async()=>{
 try{
  const c=await caches.open(version)
  const files=['volume.js','lab-media.js','atlas-media.js','pdf.js',...['107','108','109','110','403','409','411','412','414','415','416','424'].map(k=>'plates/'+k+'.jpg')]
  for(const k of e.data.keys)if(/^[a-zA-Z0-9_]+$/.test(k))files.push('models/'+k+'.glb')
  if(e.data.volume)files.push("labels.bin","visible.bin",...Array.from({length:59},(_,i)=>"axial/"+i+".bin"))
  for(const file of files)if(!await c.match(file))await c.add(file)
  e.ports[0].postMessage(true)
 }catch{e.ports[0].postMessage(false)}
})())
