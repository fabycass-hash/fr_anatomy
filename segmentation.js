// Numeric IDs 1–117 follow the Dataset297 class order. Distal bone groups are local estimates.
const tissueNames=['','Bazo','Riñón derecho','Riñón izquierdo','Vesícula biliar','Hígado','Estómago','Páncreas','Suprarrenal derecha','Suprarrenal izquierda',
 'Lóbulo superior izquierdo','Lóbulo inferior izquierdo','Lóbulo superior derecho','Lóbulo medio derecho','Lóbulo inferior derecho','Esófago','Tráquea','Tiroides','Intestino delgado','Duodeno','Colon','Vejiga','Próstata','','','Sacro','S1',
 ...['L5','L4','L3','L2','L1',...Array.from({length:12},(_,i)=>'T'+(12-i)),...Array.from({length:7},(_,i)=>'C'+(7-i))].map(t=>'Vértebra '+t),
 'Corazón','Aorta','Venas pulmonares','Tronco braquiocefálico','Subclavia derecha','Subclavia izquierda','Carótida común derecha','Carótida común izquierda','Vena braquiocefálica izquierda','Vena braquiocefálica derecha','Orejuela izquierda','Vena cava superior','Vena cava inferior','Vena porta y esplénica','Arteria ilíaca izquierda','Arteria ilíaca derecha','Vena ilíaca izquierda','Vena ilíaca derecha',
 'Húmero izquierdo','Húmero derecho','Escápula izquierda','Escápula derecha','Clavícula izquierda','Clavícula derecha','Fémur izquierdo','Fémur derecho','Coxal izquierdo','Coxal derecho','Médula espinal',
 ...['Glúteo mayor','Glúteo medio','Glúteo menor','Grupo paravertebral','Iliopsoas'].flatMap(n=>[n+' izquierdo',n+' derecho']),
 'Encéfalo','Cráneo',...['izquierda','derecha'].flatMap(s=>Array.from({length:12},(_,i)=>'Costilla '+(i+1)+' '+s)),
 'Esternón','Cartílagos costales','Grupo óseo del pie derecho','Grupo óseo del pie izquierdo','Tibia derecha','Tibia izquierda','Fíbula derecha','Fíbula izquierda','Grupo óseo de la pierna derecha','Grupo óseo de la pierna izquierda']
const stridesCT=[1,260,260*276]
let masks,tracked=0
async function loadMasks(){
 if(masks)return
 const r=await fetch('labels.bin')
 if(!r.ok)throw Error('Faltan rótulos')
 const runs=new DataView(await r.arrayBuffer()),data=new Uint8Array(260*276*469)
 let offset=0
 for(let j=0;j<runs.byteLength;j+=3){
  const end=offset+runs.getUint16(j,true),id=runs.getUint8(j+2)
  if(end>data.length||end===offset||id&&!tissueNames[id])throw Error('Rótulo inválido')
  data.fill(id,offset,end);offset=end
 }
 if(offset!==data.length)throw Error('Volumen de regiones incompleto')
 masks=data
}
const tissueAt=([x,y,z])=>masks[x+y*260+z*260*276]
function chooseTissue(id,i){
 const canvas=$('#slice'+i),point=canvas.references.get(id)
 if(!point)return
 tracked=id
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
 list.innerHTML=scan.labels?[...map.keys()].sort((x,y)=>x===tracked?-1:y===tracked?1:tissueNames[x].localeCompare(tissueNames[y],'es')).map(id=>btn(esc(tissueNames[id]),'chooseTissue('+id+','+i+')',id===tracked?'selected':'soft')).join('')||'<small>Sin regiones identificadas en este plano.</small>':''
 if(map.has(tracked))list.scrollTop=0
 return map.has(tracked)
}
function tissueFeedback(){
 const info=$('#trackName')
 if(!scan.labels){info.innerHTML='';return}
 const id=tissueAt(scan.p)
 info.innerHTML=tracked?'<strong>'+esc(tissueNames[tracked])+'</strong> · '+(id===tracked?'en la cruz':$('#slice'+(scan.plane<0?0:scan.plane)).references.has(tracked)?'visible fuera de la cruz':'fuera de este corte')+' '+btn('Quitar','tracked=0;renderSections()','quiet'):scan.index>=0?esc(ctLabels[scan.index][3]):id?'En la cruz · '+esc(tissueNames[id]):'Toca una región coloreada o elige su nombre.'
}
