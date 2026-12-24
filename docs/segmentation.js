// Numeric IDs 1–117 follow the Dataset297 class order. Distal bone groups are local estimates.
const tissueNames=['','Bazo','Riñón derecho','Riñón izquierdo','Vesícula biliar','Hígado','Estómago','Páncreas','Suprarrenal derecha','Suprarrenal izquierda',
 'Lóbulo superior izquierdo','Lóbulo inferior izquierdo','Lóbulo superior derecho','Lóbulo medio derecho','Lóbulo inferior derecho','Esófago','Tráquea','Tiroides','Intestino delgado','Duodeno','Colon','Vejiga','Próstata','','','Sacro','S1',
 ...['L5','L4','L3','L2','L1',...Array.from({length:12},(_,i)=>'T'+(12-i)),...Array.from({length:7},(_,i)=>'C'+(7-i))].map(t=>'Vértebra '+t),
 'Corazón','Aorta','Venas pulmonares','Tronco braquiocefálico','Subclavia derecha','Subclavia izquierda','Carótida común derecha','Carótida común izquierda','Vena braquiocefálica izquierda','Vena braquiocefálica derecha','Orejuela izquierda','Vena cava superior','Vena cava inferior','Vena porta y esplénica','Arteria ilíaca izquierda','Arteria ilíaca derecha','Vena ilíaca izquierda','Vena ilíaca derecha',
 'Húmero izquierdo','Húmero derecho','Escápula izquierda','Escápula derecha','Clavícula izquierda','Clavícula derecha','Fémur izquierdo','Fémur derecho','Coxal izquierdo','Coxal derecho','Médula espinal',
 ...['Glúteo mayor','Glúteo medio','Glúteo menor','Grupo paravertebral','Iliopsoas'].flatMap(n=>[n+' izquierdo',n+' derecho']),
 'Encéfalo','Cráneo',...['izquierda','derecha'].flatMap(s=>Array.from({length:12},(_,i)=>'Costilla '+(i+1)+' '+s)),
 'Esternón','Cartílagos costales','Grupo óseo del pie derecho','Grupo óseo del pie izquierdo','Tibia derecha','Tibia izquierda','Fíbula derecha','Fíbula izquierda','Grupo óseo de la pierna derecha','Grupo óseo de la pierna izquierda']
const bilateralCT=name=>[name+' derecho',name+' izquierdo']
tissueNames.push(...bilateralCT('Masetero'),...bilateralCT('Temporal'),...bilateralCT('Pterigoideo lateral'),
 ...bilateralCT('Pterigoideo medial'),'Lengua',...bilateralCT('Digástrico'),...bilateralCT('Esternocleidomastoideo'),
 ...['superior','medio','inferior'].map(s=>'Constrictor '+s+' de la faringe'),
 ...['Trapecio','Platisma','Elevador de la escápula','Escaleno anterior','Escaleno medio','Escaleno posterior',
 'Esternotiroideo','Tirohioideo','Grupo prevertebral'].flatMap(bilateralCT))
tissueNames.push(...["Deltoides","Pectoral mayor","Vasto lateral","Vasto intermedio"].flatMap(bilateralCT).map(n=>n+" · referencia parcial"))
const stridesCT=[1,260,260*276]
let masks,tracked=0
const presentTissues=new Set()
async function loadMasks(){
 if(masks)return
 const r=await fetch('labels.bin')
 if(!r.ok)throw Error('Faltan rótulos')
 const runs=new DataView(await r.arrayBuffer()),data=new Uint8Array(260*276*469)
 let offset=0
 for(let j=0;j<runs.byteLength;j+=3){
  const end=offset+runs.getUint16(j,true),id=runs.getUint8(j+2)
  if(end>data.length||end===offset||id&&!tissueNames[id])throw Error('Rótulo inválido')
  if(id)presentTissues.add(id)
  data.fill(id,offset,end);offset=end
 }
 if(offset!==data.length)throw Error('Volumen de regiones incompleto')
 masks=data
}
const tissueAt=([x,y,z])=>masks[x+y*260+z*260*276]
function chooseTissue(id,i){
 const canvas=$('#slice'+i),point=canvas.references.get(id)
 if(!point)return
 if(!selectCT(id))return
 jumpSection(point)
}
function labelPlane(canvas,i,a,b,c){
 const {p}=scan
 const start=p[c]*stridesCT[c],map=new Map(),w=extent[a],h=extent[b]
 for(let y=0;y<h;y++){
  let count=0,last=0
  for(let x=0;x<w;x++){
   const id=masks[start+y*stridesCT[b]+x*stridesCT[a]]
   count=id===last?count+1:1;last=id
   if(!id)continue
   const prev=map.get(id)
   if(!prev||count>prev.count)map.set(id,{count,x:x-Math.floor(count/2),y})
  }
 }
 canvas.references=new Map()
 for(const [id,{x,y}] of map){
  const point=p.slice();point[a]=x;point[b]=y;canvas.references.set(id,point)
 }
 const list=$('#names'+i)
 list.innerHTML=scan.labels?[...map.keys()].sort((x,y)=>x===tracked?-1:y===tracked?1:Number(isMuscleCT(y))-Number(isMuscleCT(x))||tissueNames[x].localeCompare(tissueNames[y],'es')).map(id=>btn(esc(tissueNames[id]),'chooseTissue('+id+','+i+')',id===tracked?'selected':'soft')).join('')||'<small>Sin regiones identificadas en este plano.</small>':''
 if(map.has(tracked))list.scrollTop=0
 return map.has(tracked)
}
function tissueFeedback(){
 const info=$('#trackName')
 if(!scan.labels&&!tracked){info.innerHTML='';return}
 const id=tissueAt(scan.p)
 info.innerHTML=tracked?'<strong>'+esc(tissueNames[tracked])+'</strong> · '+(id===tracked?'en la cruz':$('#slice'+(scan.plane<0?0:scan.plane)).references.has(tracked)?'visible fuera de la cruz':'fuera de este corte')+' '+btn('Quitar','tracked=0;renderSections()','quiet'):scan.index>=0?esc(ctLabels[scan.index][3]):id?'En la cruz · '+esc(tissueNames[id]):'Toca una región coloreada o elige su nombre.'
}

// For each occupied plane pick an actual voxel closest to the class centroid.
// Disconnected segments stay disconnected: never interpolate an unlabelled slice.
const pathsCT=new Map()
let sharedSlices=false
function commonSlices(path,axis){
 if(!sharedSlices||comparison.size<2)return path
 for(const id of comparison.keys()){
  if(id===tracked)continue
  const slices=new Set(trackFor(id)[axis].map(p=>p[axis]))
  path=path.filter(p=>slices.has(p[axis]))
 }
 return path
}
function trackFor(id){
 if(pathsCT.has(id))return pathsCT.get(id)
 const paths=extent.map(n=>Array.from({length:n},()=>({n:0,sum:[0,0,0],distance:Infinity})))
 for(let pass=0;pass<2;pass++){
  for(let j=masks.indexOf(id);j>=0;j=masks.indexOf(id,j+1)){
   const p=[j%260,Math.floor(j/260)%276,Math.floor(j/71760)]
   for(let k=0;k<3;k++){
    const row=paths[k][p[k]]
    if(!pass){
     row.n++
     for(let d=0;d<3;d++)row.sum[d]+=p[d]
    }else{
     const dist=(row.sum[0]/row.n-p[0])**2+(row.sum[1]/row.n-p[1])**2+4.55*(row.sum[2]/row.n-p[2])**2
     if(dist<row.distance){row.distance=dist;row.point=p}
    }
   }
  }
 }
 const currentTrack={paths:paths.map(rows=>rows.filter(r=>r.n).map(r=>r.point))}
 if(pathsCT.size>=12)pathsCT.delete(pathsCT.keys().next().value)
 pathsCT.set(id,currentTrack.paths)
 return currentTrack.paths
}
const isMuscleCT=id=>(id>=80&&id<=89)||id>=126
function followCT(id){
 scan.labels=true
 if(!selectCT(id))return
 if(!id)return renderSections()
 const axis=planes[Math.max(0,scan.plane)][3]
 const points=commonSlices(trackFor(id)[axis],axis)
 if(!points.length)return renderSections()
 jumpSection(points[Math.floor(points.length/2)].slice())
}
function trackControls(){
 const host=$('#follow')
 host.hidden=false
 const axis=planes[Math.max(0,scan.plane)][3],path=tracked?commonSlices(trackFor(tracked)[axis],axis):[]
 const near=path.reduce((best,p,i)=>Math.abs(p[axis]-scan.p[axis])<Math.abs(path[best][axis]-scan.p[axis])?i:best,0)
 const goto=i=>jumpSection(path[i].slice())
 if(!host.childElementCount){
  const ids=[...presentTissues].filter(Boolean).sort((a,b)=>tissueNames[a].localeCompare(tissueNames[b],'es'))
  host.innerHTML='<select aria-label="Seguir estructura"><option value="0">Seguir estructura…</option>'+ids.map(i=>'<option value="'+i+'">'+esc(tissueNames[i])+'</option>').join('')+'</select><div class="line"><button aria-label="Anterior con rótulo">−</button><input type="range" min="0" aria-label="Cortes con rótulo"><button aria-label="Siguiente con rótulo">+</button></div><small></small>'
 }
 const [menu,bar,caption]=host.children
 menu.value=tracked
 menu.onchange=()=>followCT(Number(menu.value))
 bar.hidden=!path.length
 caption.textContent=tracked&&sharedSlices&&comparison.size>1&&!path.length?'Sin cortes comunes en este plano. Cambia de plano o desactiva el filtro.':''
 if(!path.length)return
 const [prev,slider,next]=bar.children
 slider.max=path.length-1;slider.value=near
 slider.oninput=()=>goto(Number(slider.value))
 prev.textContent=axis===2?'↓ Inferior':'−'
 next.textContent=axis===2?'Superior ↑':'+'
 prev.disabled=near===0;next.disabled=near===path.length-1
 prev.onclick=()=>goto(near-1);next.onclick=()=>goto(near+1)
 caption.textContent=planes[Math.max(0,scan.plane)][0]+' · '+path.length+' cortes rotulados · Se omiten los cortes sin detección.'
}
function overlayNames(canvas,ctx,a,b){
 canvas.tags=[]
 if(!scan.labels)return
 const {x,y,dx,dy}=canvas.base
 const pins=new Set(comparison.keys())
 if(tracked)pins.add(tracked)
 const choices=[...canvas.references].map(([id,p])=>{
  const q=id===tracked&&tissueAt(scan.p)===tracked?scan.p:p
  return {id,u:x+(q[a]+.5)*dx,v:y+(q[b]+.5)*dy}
 }).filter(t=>(!pins.size||pins.has(t.id))&&t.u>0&&t.u<600&&t.v>0&&t.v<680)
 .sort((s,t)=>Number(t.id===tracked)-Number(s.id===tracked)||
  Number(isMuscleCT(t.id))-Number(isMuscleCT(s.id))||Math.abs(s.v-340)-Math.abs(t.v-340))
 // Keep text in two margins and order by anchor to limit line crossings.
 const tags=choices.slice(0,pins.size|| (scan.leaders?6:4)).sort((s,t)=>s.v-t.v)
 const mid=Math.ceil(tags.length/2)
 const slots=[[0,34],[302,34],[0,79],[302,79],[0,603],[302,603],[0,558],[302,558]]
 for(const [row,group] of [tags.slice(0,mid),tags.slice(mid).reverse()].entries()){
  group.forEach((tag,i)=>{
   const left=tag.u<300
   const slot=slots.find(s=>s&&!s.used&&(s[1]<300)===(row===0)&&(s[0]===0)===left)||slots.find(s=>!s.used&&(s[1]<300)===(row===0))
   slot.used=true
   ;[tag.l,tag.top]=slot
   tag.w=298
  })
 }
 ctx.save()
 if(scan.leaders)for(const {id,u,v,l,top} of tags){
  ctx.beginPath();ctx.moveTo(l+149,top+20);ctx.lineTo(u,v)
  ctx.lineWidth=5;ctx.strokeStyle='#09111ed0';ctx.stroke()
  ctx.lineWidth=2.2;ctx.strokeStyle=comparison.has(id)?'rgb('+comparison.get(id)+')':id===tracked?'#ffdf70':isMuscleCT(id)?'#ffaba2':'#dcf4ff';ctx.stroke()
  ctx.beginPath();ctx.arc(u,v,5,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill()
 }
 ctx.font='bold 24px sans-serif';ctx.textAlign='center'
 for(const tag of tags){
  const {id,l,top,w}=tag
  ctx.fillStyle=comparison.has(id)?'rgb('+comparison.get(id)+')':id===tracked?'#ffdf70':'#101b29f5';ctx.fillRect(l,top,w,40)
  ctx.fillStyle=(comparison.has(id)||id===tracked)?'#171717':isMuscleCT(id)?'#ffaba2':'#dcf4ff'
  ctx.fillText(tissueNames[id],l+w/2,top+28,w-12)
  canvas.tags.push(tag)
 }
 ctx.restore()
}

// Pins survive a change of tracking target, plane or slice.
let multiCT=false
function selectCT(id){
 if(multiCT&&id&&!comparison.has(id)){
  const color=pinColors.find(rgb=>![...comparison.values()].includes(rgb))
  if(!color){toast('Quita una de las seis marcas para añadir otra.');return false}
  comparison.set(id,color)
 }
 tracked=id
 return true
}
const comparison=new Map()
const pinColors=[[40,222,211],[245,110,172],[146,162,255],[137,226,85],[255,136,70],[210,130,255]]
function pinTissue(id){
 if(!id)return
 if(comparison.delete(id)){
  if(tracked===id)tracked=0
 }else{
  const color=pinColors.find(rgb=>![...comparison.values()].includes(rgb))
  if(!color)return toast('Quita una de las seis marcas para añadir otra.')
  comparison.set(id,color)
 }
 renderSections()
}
function compareControls(){
 const panel=$('#ctCompare')
 panel.innerHTML=(comparison.size>=2?btn(sharedSlices?'Mostrar todos los cortes':'Solo cortes comunes','toggleCommonCT()',sharedSlices?'primary':'soft'):'')+'<button aria-pressed="'+multiCT+'" class="'+(multiCT?'primary':'soft')+'" onclick="multiCT=!multiCT;if(multiCT)selectCT(tracked);renderSections()">Selección múltiple · '+(multiCT?'activa':'inactiva')+'</button>'+
 (comparison.size?btn('Limpiar marcas ('+comparison.size+'/6)','comparison.clear();tracked=0;renderSections()','soft'):'')+
 (tracked&&!comparison.has(tracked)?btn('+ Fijar '+esc(tissueNames[tracked]),'pinTissue(tracked)','soft'):'')+
 [...comparison].map(([id,rgb])=>'<span>'+btn('<b style="background:rgb('+rgb+')"></b> '+esc(tissueNames[id]),'followCT('+id+')','soft')+'<button aria-label="Quitar '+esc(tissueNames[id])+'" onclick="pinTissue('+id+')">×</button></span>').join('')
}

function toggleCommonCT(){
 sharedSlices=!sharedSlices
 const id=comparison.has(tracked)?tracked:comparison.keys().next().value
 followCT(id)
}
