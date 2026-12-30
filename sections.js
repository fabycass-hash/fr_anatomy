// x and y are samples at two source pixels per sample, z is the caudal-to-cranial slice index.
const sectionCases=bank.filter(q=>q[5]?.file?.startsWith('vh'))
const paletteCT=[[245,123,122],[55,199,225],[225,175,84],[161,138,255],[92,222,162],[247,143,96],[161,211,255]]
const scan={leaders:false,offsets:[[0,0],[0,0],[0,0]],labels:true,plane:-1,p:[130,138,380],scale:1,center:108,width:70,lines:true,index:-1,data:null}
async function sections(){
 if(!premium())return coronal27()
 show(`<div class="atlasTitle ctTitle"><h1>Cuerpo Humano en Imagen Médica</h1><div class="line">${btn('Guardar TC','downloadLayers([],true)','soft')}${btn('Cuerpo Humano 3D','atlas()','soft')}</div></div>
 <section id="ctWorkspace">
 <div class="ctToolbar"><div id="planeButtons"></div><button id="ctExpand" onclick="expandCT()">Pantalla completa</button></div>
 <div class="ctToolbar"><div class="zoomCT"><button aria-label="Alejar" onclick="zoomCT(-.5)">−</button><button id="scaleCT" onclick="zoomCT(0)">1×</button><button aria-label="Acercar" onclick="zoomCT(.5)">+</button></div>
 ${btn('Rótulos','scan.labels=!scan.labels;renderSections()','selected')}
 <button id="leaders" onclick="scan.leaders=!scan.leaders;renderSections()">Líneas</button></div>
 <div class="card ctPanel"><details><summary>Región, contraste y referencias</summary><div class="frag" id="regions"></div>
 <div class="cttools"><label>Referencia anatómica<select id="ctMarks"><option value="-1">Exploración libre</option>${ctLabels.map(([z,x,y,name],i)=>'<option value="'+i+'">'+esc(name)+' · '+z*4+'</option>').join('')}</select></label>
 <label>Contraste<select id="ctWindow"><option value="108,70">General</option><option value="104,30">Tejidos blandos</option><option value="141,166">Hueso</option><option value="62,129">Pulmón</option></select></label>
 <label>Zoom <input type="range" aria-label="Zoom de los cortes" min="1" max="6" step=".25" value="${scan.scale}" id="ctZoom"></label></div>
 <div class="frag">${btn('Color por intensidad','scan.color=!scan.color;renderSections()','soft')+btn('Guías','scan.lines=!scan.lines;renderSections()','soft')+btn('Guardar punto','saveSpot()','soft')+btn('Mis puntos','spots()','quiet')+btn('Restablecer','resetSections()','quiet')}</div>
 <small>Toca una estructura para seguirla. Con aumento, arrastra para mover la imagen. Pulsa el nivel de zoom para centrar.</small></details></div>
 <div class="ctPick"><select id="muscleList" aria-label="Seguir músculo"><option value="">Seguir músculo…</option></select>
 <div id="follow"></div></div><div id="ctCompare"></div><div id="trackName" role="status"></div><small>Segmentación aproximada · Las referencias parciales son muestras interiores orientativas, sin contorno anatómico completo. Los números indican referencias manuales.</small><div id="ctTags" class="frag"></div><div id="ctStatus" role="status">Cargando volumen local…</div><div id="views" class="ctgrid"></div></section>
 <div class="panel" id="ctInfo"></div>
 <small>Visible Human Male · NLM y University of Denver · 469 cortes axiales, uno de cada cuatro. La superposición muestra estimaciones anatómicas. El filtro de intensidad es independiente. Selecciona los puntos numerados o sus nombres en los cortes rotulados. Los planos longitudinales son reconstrucciones con escala aproximada. Índices e intensidad de pantalla sin calibración diagnóstica. La segmentación puede contener errores. Los grupos musculares no están subdivididos en su totalidad.</small>`,5)
 const ticket=screen
 try{
  await loadMasks()
  if(!scan.data){
   const r=await fetch('visible.bin')
   if(!r.ok)throw Error()
   const bytes=new Uint8Array(await r.arrayBuffer())
   if(bytes.length!==260*276*469)throw Error()
   scan.data=bytes
  }
 }catch{if(ticket===screen)$('#ctStatus').innerHTML='No se pudo cargar el volumen. '+btn('Reintentar','sections()');return}
 if(ticket!==screen)return
 const muscles=$('#muscleList')
 for(const id of [...presentTissues].sort((a,b)=>tissueNames[a].localeCompare(tissueNames[b],"es")))if(isMuscleCT(id))muscles.add(new Option(tissueNames[id],id))
 muscles.onchange=()=>{if(muscles.value)followCT(Number(muscles.value))}
 $('#regions').innerHTML=[['Cabeza',445],['Cuello',410],['Tórax',380],['Abdomen',325],['Pelvis',275],['Muslo',184],['Rodilla',144],['Pierna',96],['Pie',33]].map(([n,z])=>btn(n,'tracked=0;jumpSection([130,138,'+z+'])','quiet')).join('')
 $('#ctZoom').oninput=e=>{scan.scale=Number(e.target.value);renderSections()}
 $('#ctMarks').value=scan.index
 $('#ctMarks').onchange=e=>markSection(Number(e.target.value))
 $('#ctWindow').value=scan.center+','+scan.width
 $('#ctWindow').onchange=e=>{[scan.center,scan.width]=e.target.value.split(',').map(Number);renderSections()}
 $('#views').innerHTML=planes.map(([name,a,b,c],i)=>`<section class="slice"><div class="spread"><strong>${name}</strong><span id="place${i}"></span></div><canvas aria-label="Corte ${name}" id="slice${i}" width="600" height="680"></canvas><div class="line">${btn(c===2?'↓ Inferior':'−','stepSlice('+c+',-1)')}<input aria-label="Índice ${name}" type="range" min="0" max="${extent[c]-1}" id="sl${i}">${btn(c===2?'Superior ↑':'+','stepSlice('+c+',1)')}</div><div class="ctNames" id="names${i}"></div></section>`).join('')
 planes.forEach(([,a,b,c],i)=>{
  const canvas=$('#slice'+i),slider=$('#sl'+i)
  slider.oninput=()=>stepSlice(c,Number(slider.value)-scan.p[c])
  let base
  const point=e=>{
   const r=canvas.getBoundingClientRect()
   const x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*680/r.height
   const tag=canvas.tags.find(t=>x>=t.l&&x<t.l+t.w&&y>=t.top&&y<t.top+40)
   if(tag)return chooseTissue(tag.id,i)
   const pos=[...scan.p]
   pos[a]=bound(Math.round((x-base.x)/base.dx-.5),a)
   pos[b]=bound(Math.round((y-base.y)/base.dy-.5),b)
   if((scan.labels||multiCT)&&tissueAt(pos)&&!selectCT(tissueAt(pos)))return
   jumpSection(pos)
  }
  const fingers=new Map()
  const distance=()=>{const [r,s]=fingers.values();return Math.hypot(r.clientX-s.clientX,r.clientY-s.clientY)}
  let initial=0,zoom,gesture=false,drag=null,moved=false
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
   if(fingers.size===2){gesture=true;initial=distance()||1;zoom=scan.scale;return}
   if(fingers.size!==1)return
   gesture=false;base=canvas.base;moved=false
   drag=[e.clientX,e.clientY,...scan.offsets[i]]
   const r=canvas.getBoundingClientRect()
   const mark=canvas.marks.find(m=>Math.hypot((e.clientX-r.left)*600/r.width-m.x,(e.clientY-r.top)*680/r.height-m.y)<20)
   if(mark){gesture=true;markSection(mark.index)}
  }
  canvas.onpointermove=e=>{
   if(!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,e)
   if(fingers.size===2){
    scan.scale=Math.max(1,Math.min(6,Math.round(zoom*distance()/initial*4)/4))
    $('#ctZoom').value=scan.scale;renderSections()
   }else if(!gesture&&drag){
    if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)return
    moved=true
    if(scan.scale>1){
     const r=canvas.getBoundingClientRect()
     scan.offsets[i]=[Math.max(-300*scan.scale,Math.min(300*scan.scale,drag[2]+600*(e.clientX-drag[0])/r.width)),Math.max(-340*scan.scale,Math.min(340*scan.scale,drag[3]+680*(e.clientY-drag[1])/r.height))]
     renderSections()
    }else if(!tracked)point(e)
   }
  }
  canvas.onpointerup=e=>{if(!moved&&!gesture&&fingers.has(e.pointerId))point(e);fingers.delete(e.pointerId)}
  canvas.onpointercancel=e=>fingers.delete(e.pointerId)
  canvas.onwheel=e=>{
   e.preventDefault()
   if(e.ctrlKey||e.shiftKey){
    scan.scale=Math.max(1,Math.min(6,scan.scale-.25*Math.sign(e.deltaY)))
    $('#ctZoom').value=scan.scale;renderSections()
   }else stepSlice(c,Math.sign(e.deltaY))
  }
 })
 renderSections()
}
const extent=[260,276,469],planes=[['Axial',0,1,2],['Coronal',0,2,1],['Sagital',1,2,0]]
const bound=(v,i)=>Math.max(0,Math.min(extent[i]-1,v))
function stepSlice(i,d){
 if(!d)return
 if(tracked){
  const path=trackFor(tracked)[i],goal=bound(scan.p[i]+d,i)
  const point=d>0?path.find(p=>p[i]>=goal):path.findLast(p=>p[i]<=goal)
  return jumpSection((point||path[d>0?path.length-1:0]).slice())
 }
 const p=[...scan.p];p[i]=bound(p[i]+d,i);jumpSection(p)}
function jumpSection(p,index=-1){scan.offsets=[[0,0],[0,0],[0,0]];scan.p=p;scan.index=index;$('#ctMarks').value=index;renderSections()}
function resetSections(){multiCT=false;comparison.clear();tracked=0;Object.assign(scan,{scale:1,center:108,width:70,lines:true,plane:-1,labels:true,color:false,leaders:false});$('#ctZoom').value=1;$('#ctWindow').value='108,70';jumpSection([130,138,380])}
function markSection(i){
 tracked=0
 if(i<0)return jumpSection(scan.p)
 const [z,x,y]=ctLabels[i]
 scan.lines=scan.labels=true
 jumpSection([x,y,z],i)
}
const axialValues=Float32Array.from({length:256},(_,i)=>i<=60?i*1.5:i<=180?90+(i-60)/4:i<=245?120+(i-180)*140/65:260+(i-245)*14.95)
let axialBlock=-1,axialBytes,axialTimer,requestBlock
function loadAxial(z){
 const block=Math.floor(z/8)
 if(block===axialBlock||requestBlock===block||!window.DecompressionStream)return
 clearTimeout(axialTimer)
 axialTimer=setTimeout(async()=>{
  requestBlock=block
  try{
   const r=await fetch('axial/'+block+'.bin')
   if(!r.ok)return
   const bytes=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
   if(bytes.length!==Math.min(8,469-block*8)*520*552||Math.floor(scan.p[2]/8)!==block)return
   axialBytes=bytes;axialBlock=block
   if($('#slice0'))renderSections()
  }catch{/* Retain the overview on older WebViews and offline cache misses. */}
  finally{if(requestBlock===block)requestBlock=null}
 },90)
}
function selectPlane(i){scan.plane=i;renderSections()}
function saveSpot(){
 const name=prompt('Nombre del punto anatómico')
 if(!name?.trim())return
 u.spots=[{name:name.trim().slice(0,64),p:[...scan.p]},...(u.spots||[])].slice(0,80)
 save();toast('Punto guardado en el perfil.')
}
function spots(){
 popup('Mis puntos',(u.spots||[]).map((s,i)=>'<div class="spread">'+row(s.name,'modal.close();jumpSection(u.spots['+i+'].p)')+btn('Eliminar','u.spots.splice('+i+',1);save();spots()','quiet')+'</div>').join('')||'Todavía no hay puntos guardados.')
}
function renderSections(){
 const {p,scale,data,center,width,index}=scan
 if(!data||!$('#slice0'))return
 if(scale===1)scan.offsets=[[0,0],[0,0],[0,0]]
 $('#scaleCT').textContent=scale+'×'
 $('#leaders').classList.toggle('selected',scan.leaders)
 $('#leaders').disabled=!scan.labels
 loadAxial(p[2])
 const hd=axialBlock===Math.floor(p[2]/8)
 $('#ctStatus').textContent='Corte '+p[2]*4+' · '+scale+'× · Axial '+(hd?'520 × 552':'260 × 276')
 $('#planeButtons').innerHTML=['Tres planos','Axial','Coronal','Sagital'].map((n,i)=>btn(n,'selectPlane('+(i-1)+')',scan.plane===i-1?'selected':'')).join('')
 $('#views').classList.toggle('single',scan.plane!==-1)
 const marks=ctLabels.flatMap(([z,x,y,name],j)=>z===p[2]?[{j,x,y,name}]:[])
 const labelButton=document.querySelector('button[onclick^="scan.labels"]')
 document.querySelector('button[onclick^="scan.color"]').className=scan.color?'selected':'soft'
 document.querySelector('button[onclick^="scan.lines"]').className=scan.lines?'selected':'soft'
 labelButton.classList.toggle('selected',scan.labels)
 labelButton.textContent='Rótulos';labelButton.setAttribute('aria-pressed',scan.labels)
 $('#muscleList').value=isMuscleCT(tracked)?String(tracked):''
 $('#ctTags').innerHTML=scan.labels&&scan.plane<1&&!tracked?marks.map(({name,j},k)=>btn((k+1)+' · '+name,'markSection('+j+')',index===j?'selected':'soft')).join(''):''
 $('#ctInfo').innerHTML=index<0?'<h3>Exploración libre</h3><p>Elige una región o pulsa una referencia en el corte axial.</p>':'<h2>'+esc(ctLabels[index][3])+'</h2><p>Referencia puntual · Corte axial '+p[2]*4+'</p>'
 planes.forEach(([,a,b,c],i)=>{
  const w=extent[a],h=extent[b],canvas=$('#slice'+i),ctx=canvas.getContext('2d'),image=document.createElement('canvas')
  canvas.parentElement.hidden=scan.plane!==-1&&scan.plane!==i
  if(canvas.parentElement.hidden)return
  labelPlane(canvas,i,a,b,c)
  const factor=hd&&i===0?2:1
  image.width=w*factor;image.height=h*factor
  const ic=image.getContext('2d'),pixels=ic.createImageData(image.width,image.height)
  const strides=[1,260,260*276]
  let k=0
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++){
   const t=factor===2?axialValues[axialBytes[(p[2]%8*552+y)*520+x]]:data[x*strides[a]+y*strides[b]+p[c]*strides[c]]
   const v=Math.max(0,Math.min(255,(t-center)*255/width+128))
   const id=scan.labels||tracked||comparison.size?masks[Math.floor(x/factor)*strides[a]+Math.floor(y/factor)*strides[b]+p[c]*strides[c]]:0
   if(id&&(scan.labels||id===tracked||comparison.has(id))){
    const selected=tracked===id||comparison.has(id)
    const rgb=comparison.get(id)||(selected?[255,197,55]:paletteCT[id%paletteCT.length])
    const alpha=selected?.54:tracked?.055:.21
    for(let ch=0;ch<3;ch++)pixels.data[k++]=v*(1-alpha)+alpha*rgb[ch]
    pixels.data[k++]=255
    continue
   }
   // Optional pseudocolor is based on display intensity only, never tissue classification.
   const hue=scan.color?Math.min(1,Math.max(0,(v-35)/190)):0
   pixels.data[k++]=v*(1+.32*hue);pixels.data[k++]=v*(1-.15*hue);pixels.data[k++]=v*(1-.36*hue);pixels.data[k++]=255
  }
  ic.putImageData(pixels,0,0)
  const ratio=b===2?4/1.875:1
  const dx=scale*Math.min(570/w,640/(h*ratio)),dy=dx*ratio*(b===2?-1:1)
  const x=300+scan.offsets[i][0]-(scale>1?p[a]+.5:w/2)*dx,y=340+scan.offsets[i][1]-(scale>1?p[b]+.5:h/2)*dy
  canvas.base={x,y,dx,dy}
  ctx.fillStyle='#070e17';ctx.fillRect(0,0,600,680)
  ctx.save();ctx.translate(x,y);ctx.scale(dx,dy);ctx.drawImage(image,0,0,w,h);ctx.restore()
  canvas.marks=[]
  if(scan.labels&&i===0&&!tracked)marks.forEach((m,n)=>{
   const X=x+(m.x+.5)*dx,Y=y+(m.y+.5)*dy
   canvas.marks.push({x:X,y:Y,index:m.j})
   ctx.beginPath();ctx.arc(X,Y,12,0,Math.PI*2)
   ctx.fillStyle=index===m.j?'#ffe16c':'#a72832';ctx.fill()
   ctx.strokeStyle='white';ctx.lineWidth=1.8;ctx.stroke()
   ctx.fillStyle=index===m.j?'black':'white';ctx.font='bold 17px sans-serif';ctx.textAlign='center'
   ctx.fillText(n+1,X,Y+6)
  })
  if(scan.lines){
   const u=x+(p[a]+.5)*dx,v=y+(p[b]+.5)*dy
   ctx.strokeStyle='#5cf2de';ctx.lineWidth=1.6;ctx.beginPath()
   ctx.moveTo(0,v);ctx.lineTo(u-12,v);ctx.moveTo(u+12,v);ctx.lineTo(600,v)
   ctx.moveTo(u,0);ctx.lineTo(u,v-12);ctx.moveTo(u,v+12);ctx.lineTo(u,680);ctx.stroke()
   ctx.beginPath();ctx.arc(u,v,11,0,Math.PI*2);ctx.stroke()
  }
  ctx.font='bold 23px sans-serif';ctx.fillStyle='white';ctx.textAlign='center'
  ctx.fillText(i===2?'A':'D',15,347);ctx.fillText(i===2?'P':'I',585,347)
  ctx.fillText(i===0?'A':'S',300,24);ctx.fillText(i===0?'P':'Inf',300,672)
  overlayNames(canvas,ctx,a,b)
  $('#sl'+i).value=p[c];$('#place'+i).textContent=(p[c]+1)+' / '+extent[c]
 })
 tissueFeedback();trackControls();compareControls()
}

function zoomCT(delta){
 scan.scale=delta?Math.max(1,Math.min(6,scan.scale+delta)):1
 $('#ctZoom').value=scan.scale
 renderSections()
}
async function expandCT(){
 const host=$('#ctWorkspace')
 if(document.fullscreenElement)return document.exitFullscreen()
 if(host.classList.contains('expanded'))host.classList.remove('expanded')
 else try{await host.requestFullscreen()}catch{host.classList.add('expanded')}
 syncCT()
}
function syncCT(){
 const host=$('#ctWorkspace')
 if(!host)return
 $('#ctExpand').textContent=(document.fullscreenElement===host||host.classList.contains('expanded'))?'Salir':'Pantalla completa'
}
document.addEventListener('fullscreenchange',syncCT)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#ctWorkspace.expanded'))expandCT()
})
// The free viewer never downloads segmentations or exposes a tissue picker.
async function coronal27(){
 show(`<section class="narrow"><h1>Cuerpo Humano en Imagen Médica</h1>
 <div class="frag">${btn('Coronal','coronal27()','primary')+['Axial','Sagital','Rótulos','Seguimiento'].map(n=>btn(n,'plans()','soft')).join('')}</div>
 <div class="panel"><div class="spread"><strong>Vista básica</strong><span id="position27"></span></div>
 <canvas id="coronal27" width="260" height="469" aria-label="Corte coronal"></canvas>
 <label>Anterior · Posterior<input id="depth27" type="range" min="0" max="275" value="138" disabled></label>
 <div class="frag">${btn('Anterior','step27(-1)')+btn('Posterior','step27(1)')+btn('Ver planes','plans()','soft')}</div>
 <small>Reconstrucción educativa sin calibración diagnóstica.</small></div></section>`,5)
 const ticket=screen,canvas=$('#coronal27'),depth=$('#depth27'),ctx=canvas.getContext('2d')
 try{
  if(!scan.data){
   const res=await fetch('visible.bin')
   if(!res.ok)throw Error()
   const data=new Uint8Array(await res.arrayBuffer())
   if(data.length!==260*276*469)throw Error()
   scan.data=data
  }
 }catch{if(ticket===screen)$('#position27').innerHTML=btn('Reintentar','coronal27()');return}
 if(screen!==ticket)return
 const img=ctx.createImageData(260,469)
 function render(){
  const y=Number(depth.value)
  let k=0
  for(let z=468;z>=0;z--){
   const row=260*(276*z+y)
   for(let x=0;x<260;x++){
    const v=(scan.data[row+x]-108)*255/70+128
    img.data[k++]=v;img.data[k++]=v;img.data[k++]=v;img.data[k++]=255
   }
  }
  ctx.putImageData(img,0,0)
  $('#position27').textContent=(y+1)+' / 276'
 }
 depth.disabled=false;depth.oninput=render
 window.step27=n=>{depth.value=Number(depth.value)+n;render()}
 canvas.onclick=plans
 render()
}
