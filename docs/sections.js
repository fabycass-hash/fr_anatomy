// x and y are samples at two source pixels per sample, z is the caudal-to-cranial slice index.
const sectionCases=bank.filter(q=>q[5]?.file?.startsWith('vh'))
const scan={p:[130,138,380],scale:1,center:108,width:70,lines:true,index:-1,data:null}
async function sections(){
 show(`<div class="spread"><h1>Atlas de cortes</h1>${btn('Guardar TC','downloadLayers([],true)','soft')}${btn('Atlas 3D','atlas()','soft')}</div>
 <div class="card"><div class="frag" id="regions"></div>
 <div class="cttools"><label>Referencia anatómica<select id="ctMarks"><option value="-1">Exploración libre</option>${sectionCases.map((q,i)=>'<option value="'+i+'">'+esc(q[3][0])+' · '+q[5].file.slice(2)+'</option>').join('')}</select></label>
 <label>Contraste<select id="ctWindow"><option value="108,70">General</option><option value="104,30">Tejidos blandos</option><option value="141,166">Hueso</option><option value="62,129">Pulmón</option></select></label>
 <label>Zoom <input type="range" aria-label="Zoom de los cortes" min="1" max="6" step=".25" value="${scan.scale}" id="ctZoom"></label></div>
 <div class="frag">${btn('Mostrar u ocultar guías','scan.lines=!scan.lines;renderSections()','soft')+btn('Guardar punto','saveSpot()','soft')+btn('Mis puntos','spots()','quiet')+btn('Restablecer','resetSections()','quiet')}</div>
 <small>Arrastra la cruz en cualquier plano para sincronizar las tres vistas. Desliza la barra para recorrer cortes. El zoom se centra en la cruz.</small></div>
 <div id="ctStatus" role="status">Cargando volumen local…</div><div id="views" class="ctgrid"></div>
 <div class="panel" id="ctInfo"></div>
 <small>Visible Human Male · NLM y University of Denver · 469 cortes axiales, uno de cada cuatro. Los planos longitudinales son reconstrucciones con escala aproximada. Índices e intensidad de pantalla sin calibración diagnóstica. Las referencias señalan puntos de estudio, no segmentaciones.</small>`,1)
 const ticket=screen
 try{
  if(!scan.data){
   const r=await fetch('visible.bin')
   if(!r.ok)throw Error()
   const bytes=new Uint8Array(await r.arrayBuffer())
   if(bytes.length!==260*276*469)throw Error()
   scan.data=bytes
  }
 }catch{if(ticket===screen)$('#ctStatus').innerHTML='No se pudo cargar el volumen. '+btn('Reintentar','sections()');return}
 if(ticket!==screen)return
 $('#regions').innerHTML=[['Cabeza',445],['Cuello',410],['Tórax',375],['Abdomen',323],['Pelvis',265],['Muslo',190],['Rodilla',142],['Pierna',92],['Pie',32]].map(([n,z])=>btn(n,'jumpSection([130,138,'+z+'])','quiet')).join('')
 $('#ctZoom').oninput=e=>{scan.scale=Number(e.target.value);renderSections()}
 $('#ctMarks').value=scan.index
 $('#ctMarks').onchange=e=>markSection(Number(e.target.value))
 $('#ctWindow').value=scan.center+','+scan.width
 $('#ctWindow').onchange=e=>{[scan.center,scan.width]=e.target.value.split(',').map(Number);renderSections()}
 $('#views').innerHTML=planes.map(([name,a,b,c],i)=>`<section class="slice"><div class="spread"><strong>${name}</strong><span id="place${i}"></span></div><canvas aria-label="Corte ${name}" id="slice${i}" width="600" height="680"></canvas><div class="line">${btn('−','stepSlice('+c+',-1)')}<input aria-label="Índice ${name}" type="range" min="0" max="${extent[c]-1}" id="sl${i}">${btn('+','stepSlice('+c+',1)')}</div></section>`).join('')
 planes.forEach(([,a,b,c],i)=>{
  const canvas=$('#slice'+i),slider=$('#sl'+i)
  slider.oninput=()=>stepSlice(c,Number(slider.value)-scan.p[c])
  let base
  const point=e=>{
   const r=canvas.getBoundingClientRect()
   const x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*680/r.height
   const pos=[...scan.p]
   pos[a]=bound(Math.round((x-base.x)/base.dx-.5),a)
   pos[b]=bound(Math.round((y-base.y)/base.dy-.5),b)
   jumpSection(pos)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);base=canvas.base;point(e)}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))point(e)}
  canvas.onwheel=e=>{e.preventDefault();stepSlice(c,Math.sign(e.deltaY)) }
 })
 renderSections()
}
const extent=[260,276,469],planes=[['Axial',0,1,2],['Coronal',0,2,1],['Sagital',1,2,0]]
const bound=(v,i)=>Math.max(0,Math.min(extent[i]-1,v))
function stepSlice(i,d){const p=[...scan.p];p[i]=bound(p[i]+d,i);jumpSection(p)}
function jumpSection(p,index=-1){scan.p=p;scan.index=index;$('#ctMarks').value=index;renderSections()}
function resetSections(){Object.assign(scan,{scale:1,center:108,width:70,lines:true});$('#ctZoom').value=1;$('#ctWindow').value='108,70';jumpSection([130,138,380])}
function markSection(i){
 if(i<0)return jumpSection(scan.p)
 const {file,at:[x,y]}=sectionCases[i][5]
 scan.lines=true
 jumpSection([Math.round(x*260/280),Math.round(y*276/280),Math.round(Number(file.slice(2))/4)],i)
}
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
 $('#ctStatus').textContent='Corte de origen '+p[2]*4+' · '+scale+'×'
 const q=sectionCases[index]
 $('#ctInfo').innerHTML=q?'<h2>'+esc(q[3][0])+'</h2><p>'+esc(q[5].view)+' · '+esc(q[4])+'</p>':'<h3>Anatomía seccional</h3><p>Selecciona una referencia para situarla en los tres planos.</p>'
 $('#ctInfo').innerHTML+=btn('Test de cortes · 10 preguntas','start("Test de cortes",pick(sectionCases,10).map(q=>qTask(q)))','primary')
 planes.forEach(([,a,b,c],i)=>{
  const w=extent[a],h=extent[b],canvas=$('#slice'+i),ctx=canvas.getContext('2d'),image=document.createElement('canvas')
  image.width=w;image.height=h
  const ic=image.getContext('2d'),pixels=ic.createImageData(w,h)
  const strides=[1,260,260*276]
  let k=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=data[x*strides[a]+y*strides[b]+p[c]*strides[c]]
   const v=(t-center)*255/width+128
   pixels.data[k++]=v;pixels.data[k++]=v;pixels.data[k++]=v;pixels.data[k++]=255
  }
  ic.putImageData(pixels,0,0)
  const ratio=b===2?4/1.875:1
  const dx=scale*Math.min(570/w,640/(h*ratio)),dy=dx*ratio*(b===2?-1:1)
  const x=300-(scale>1?p[a]+.5:w/2)*dx,y=340-(scale>1?p[b]+.5:h/2)*dy
  canvas.base={x,y,dx,dy}
  ctx.fillStyle='#070e17';ctx.fillRect(0,0,600,680)
  ctx.save();ctx.translate(x,y);ctx.scale(dx,dy);ctx.drawImage(image,0,0);ctx.restore()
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
  $('#sl'+i).value=p[c];$('#place'+i).textContent=(p[c]+1)+' / '+extent[c]
 })
}
