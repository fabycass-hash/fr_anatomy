let zone=null
let layers=['esq'],piece=null,hidden=[],splitView=false,alone=null,organ=null,sidePart=null
const modelTools=()=>'<div class="tools">'+btn('− Alejar','zoom3(1.33)')+btn('Centrar','reframe()')+btn('+ Acercar','zoom3(.75)')+'</div>'
function canLayer(k){return k==='skin'||k==='Visceral'||k==='teg'||k==='rep'||organFiles.includes(k)||premium()||u.layers.includes(k)}
function atlas(layer,detail=null,region=null){
 zone=region
 if(zone!=null)layers=zoneSets[zone].files||[zoneSets[zone].s]
 organ=detail
 hidden=organ===12?organGroups[12].ids.slice(26):[];splitView=false;alone=null;sidePart=null
 if(detail!=null){layers=organGroups[detail].layers;if(detail===12){u.female=true;save()}}
 else if(zone==null&&layers.some(k=>organFiles.includes(k)||['Visceral','skin'].includes(k)))layers=['esq']
 if(layer)layers=[layer]
 layers=layers.filter(canLayer)
 if(!layers.length)layers=['esq']
 piece=null
 show(`<div class="spread"><h1>Atlas 3D</h1>${btn('Atlas de cortes · TC','sections()','primary')}${btn(icon('download')+' Guardar','downloadLayers(filesFor(layers,u.female))','soft')}</div><div class="specbar"><label>Disección por órgano<select id="spec" onchange="openOrgan(Number(this.value))"><option value="-1">Cuerpo completo</option>${organGroups.map((o,i)=>'<option value="'+i+'" '+(i===organ?'selected':'')+'>'+o.title+'</option>').join('')}</select></label><div class="line">${btn('Masculino','sexView(false)',u.female?'':'selected')+btn('Femenino','sexView(true)',u.female?'selected':'')}</div></div>
 <small>Versión de evaluación · Referencias anatómicas educativas</small><label class="zone">Detalle por región<select id="area3d" onchange="openZone(Number(this.value))"><option value="-1">Elegir territorio…</option>${zoneSets.map(({name,s},i)=>'<option value="'+i+'" '+(i===zone?'selected':'')+'>'+esc((systems.find(q=>q.k===s)?.n||'Despiece')+' · '+name)+'</option>').join('')}</select></label>
 <input id="search"  type="search" placeholder="Buscar estructura · ej. nervio mediano" aria-label="Buscar en el atlas"><div id="results" class="list"></div>
 <div class="duo"><div><div id="viewer"><div class="model" id="body3"></div><div class="tools">${btn('Mover','moveView(this)')+btn('Pantalla completa','fullView(this)')}</div>${modelTools()}<div id="picked"></div><small>${layers.includes('teg')?'Los puntos sitúan regiones aproximadas. Gira para explorar el dorso. ':''}Un dedo para girar o mover · Dos para desplazar y acercar</small></div><div id="cuts"></div><small>${zone!=null?'Modelo regional de referencia · piezas seleccionadas.':organ!=null?'Pieza aislada de referencia · Visible Human Female.':u.female?'Superficie y aparato reproductor femeninos. Los sistemas internos compartidos se muestran sin la piel para respetar la postura de cada modelo.':'BodyParts3D · Sistema seleccionado sobre referencia masculina.'}</small></div>
 <div class="flow"><div class="panel" id="note"><h2>Explora el cuerpo</h2><p>Gira con un dedo, acerca con dos y toca cualquier pieza para abrir su ficha.</p><small>${parts.length} piezas · ${concepts.length} fichas · BodyParts3D, Z-Anatomy y HRA</small></div>
 <div class="card"><div class="spread"><h3>${organ==null?'Capas':organGroups[organ].title}</h3>${organ==null?btn('Ver órganos','organs()','soft'):btn('Volver al cuerpo','atlas("teg")','soft')}</div><div class="frag" id="layerButtons"></div><small>Activa o retira capas. Completa lecciones o usa Premium para ampliar el atlas.</small></div></div></div>`,1)
 $('#search').oninput=searchAtlas
 drawAtlas()
}
function searchAtlas(){
 const query=norm($('#search').value).trim()
 if(!query){$('#results').innerHTML='';return}
 const match=t=>query.split(' ').every(w=>norm(t).includes(w))
 const groups=zoneSets.map((z,i)=>match(z.name)?row('Territorio · '+z.name,'openZone('+i+')','layers'):'').join('')+organGroups.map((o,i)=>match(o.title)?row('Disección · '+o.title,'openOrgan('+i+')','layers'):'').join('')
 const found=concepts.map((c,i)=>[c,i]).filter(([c,i])=>match(c.n+' '+(c.s==='lin'?'ganglios ':'')+(latin[i]||'')+' '+(c.organ!=null?c.g:''))).slice(0,8)
 const refs=bank.filter(q=>match(q[3][0])||match(q[4])).slice(0,4)
 $('#results').innerHTML=groups+found.map(([c,i])=>row(c.n+(c.organ!=null?' · '+c.g:''),'isolate('+i+')',canLayer(c.s)?'box':'lock')).join('')+refs.map(q=>row('Ficha · '+(q[4]||q[3][0]).slice(0,75),'studyRef('+bank.indexOf(q)+')','book-open')).join('')+(!found.length?'<p>Sin malla individual para esta búsqueda.</p>':'')
}
function studyRef(i){const q=bank[i];popup('Ficha del test','<p>'+esc(q[2])+'</p><strong>'+esc(q[3][0])+'</strong><p>'+esc(q[4])+'</p><small>'+esc(q[9])+'</small>')}
function singleLayer(){if(organ!=null)return atlas('teg');atlas(piece!=null?concepts[piece].s:layers.at(-1))}
function organs(){
 const open=['res','dig','uri','car','lin','rep','end'].filter(canLayer)
 if(!open.length)return plans()
 layers=open;atlas()
}
function toggleLayer(k){
 if(!canLayer(k))return plans()
 if(layers.includes(k)&&layers.length===1)return
 if(zone!=null||k==='teg'||layers.includes('teg'))return atlas(k)
 layers=layers.includes(k)?layers.filter(a=>a!==k):[...layers,k];piece=null
 atlas()
}
function openZone(i){
 if(i<0)return atlas('esq')
 const z=zoneSets[i]
 if((z.files||[z.s]).some(k=>!canLayer(k)))return plans()
 if(z.s==='rep'){u.female=false;save()}
 atlas(null,null,i)
}
function openOrgan(i){if(i<0)atlas('teg');else atlas(null,i)}
function isolate(i){
 const c=concepts[i]
 if(!canLayer(c.s))return plans()
 if(zone!=null&&zoneSets[zone].ids.includes(i)){}else if(c.organ!=null){if(organ!==c.organ)openOrgan(c.organ)}
 else{
  if(['teg','rep'].includes(c.s))u.female=c.g.startsWith('Visible Human Female')
  save();atlas(c.s)
 }
 $('#results').innerHTML='';$('#search').value=''
 piece=i;alone=i;hidden=[];sidePart=null;splitView=false;drawAtlas();describe(i);$('#viewer').scrollIntoView({block:'nearest'})
}
function visibleIds(){
 if(zone!=null)return zoneSets[zone].ids
 if(organ!=null)return organGroups[organ].ids
 return concepts.flatMap((c,i)=>layers.includes(c.s)&&![70,350,353].includes(i)&&(!['teg','rep'].includes(c.s)||c.g.startsWith('Visible Human Female')===!!u.female)?[i]:[])
}
function mask(ids){
 const set=new Set(hidden),restore=ids.every(i=>set.has(i))
 ids.forEach(i=>restore?set.delete(i):set.add(i))
 if(visibleIds().every(i=>set.has(i)))return toast('Mantén al menos una pieza visible.')
 hidden=[...set];alone=null;sidePart=null
 if(hidden.includes(piece))piece=null
 drawAtlas()
}
function restoreView(){
 hidden=[];alone=null;sidePart=null;splitView=false;piece=null;drawAtlas()
}
function selectPart(i){
 piece=i;hidden=hidden.filter(k=>k!==i);alone=null;sidePart=null;drawAtlas();describe(i);$('#viewer').scrollIntoView({block:'nearest'})
}
function drawAtlas(){
 const move=$('#viewer .tools button')
 move.classList.remove('selected');move.textContent='Mover'
 const pool=visibleIds(),visible=pool.filter(i=>!hidden.includes(i))
 const toggle=(list,title)=>btn((list.every(i=>hidden.includes(i))?'Mostrar ':'Ocultar ')+title,'mask(['+list+'])','soft')
 $('#cuts').innerHTML=(organ===0?btn('Test de ojo y órbita','eyeTest()','primary wide'):'')+'<div class="frag">'+btn('Restaurar','restoreView()')+(visible.length>1?btn(splitView?'Reunir':'Separar','alone=null;sidePart=null;splitView=!splitView;drawAtlas()'):'')+(organ===0?toggle(pool.slice(23,30),'músculos')+toggle(pool.slice(0,3),'conjuntiva'):'')+'</div><small>'+ (alone==null?visible.length:1)+' de '+pool.length+' estructuras visibles'+(splitView?' · Tamaños normalizados, sin escala':'')+'</small>'
 const shortcuts=[]
 if(layers.includes('lin'))shortcuts.push(btn('Mostrar u ocultar marcadores','toggleMarkers()','soft')+'<small>Los puntos representan grupos ganglionares y no su tamaño.</small>')
 if(zone==null&&organ==null){
  if(layers.includes('teg'))shortcuts.push(btn('Mostrar u ocultar puntos','toggleMarkers()','soft'),btn('Mapa cutáneo de referencia','openZone('+zoneSets.findIndex(z=>z.s==='skin')+')','soft'),btn('Cortes histológicos','skinTest()','soft'))
  if(layers.includes('rep')&&u.female)shortcuts.push(btn('Ovarios, trompas y ligamentos','openOrgan(12)','primary'))
  for(let j=0;j<zoneSets.length;j++){
   const z=zoneSets[j]
   if(layers.includes(z.s)&&z.s!=='skin'&&!(u.female&&z.s==='rep'))shortcuts.push(btn(z.name,'openZone('+j+')','soft'))
  }
 }
 if(zone==null&&layers.includes('dig'))shortcuts.push(btn('Segmentos del hígado','openOrgan(4)','soft'),btn('Colon por porciones','openZone(17)','soft'))
 if(zone==null&&layers.includes('res'))shortcuts.push(btn('Laringe','openZone(18)','soft'),btn('Faringe','openZone(19)','soft'))
 if(zone==null&&layers.includes('car'))shortcuts.push(btn('Arcos de la mano','openZone(20)','soft'),btn('Arcos del pie','openZone(21)','soft'))
 if(organ===12)shortcuts.push(toggle(pool.slice(26),'ligamentos y pliegues'),toggle(pool.slice(22,26),'vasos'),btn('Anexos','hidden=visibleIds().filter((_,i)=>i<12||i>21);alone=piece=sidePart=null;drawAtlas()','soft'))
 if(organ===4)shortcuts.push(btn('Segmentos hepáticos','hidden=visibleIds().filter((_,i)=>i<10||i>19);alone=piece=sidePart=null;drawAtlas()','soft'))
 if(zone!=null)shortcuts.push(btn('Volver al cuerpo','atlas("esq")','soft'))
 $('#cuts').insertAdjacentHTML('beforeend','<div class="frag">'+shortcuts.join('')+'</div>')
 const list=pool.map(i=>'<div class="partrow">'+btn(esc(nameOf(i)),'selectPart('+i+')',i===piece?'selected':'quiet')+btn('Aislar','isolate('+i+')','quiet')+btn(hidden.includes(i)?'Mostrar':'Ocultar','mask(['+i+'])','soft')+'</div>').join('')
 $('#layerButtons').innerHTML=(organ==null?systems.map(s=>btn((canLayer(s.k)?'':icon('lock'))+s.n,'toggleLayer("'+s.k+'")',layers.includes(s.k)?'selected':'')).join(''):'')+'<details class="wide" '+(organ!=null?'open':'')+'><summary>Despiece · '+pool.length+'</summary>'+list+'</details>'
 if(piece==null)$('#note').innerHTML='<h2>'+esc(zone!=null?zoneSets[zone].name:organ!=null?organGroups[organ].title:'Explora el cuerpo')+'</h2><p>Toca una pieza para aislarla, ocultarla o acercarla. Usa el despiece para ver estructuras profundas.</p>'
 drawBody($('#body3'),{skinHit:splitView?null:surfaceInfo,female:u.female,layers,ids:alone!=null?[alone]:visible,onlyPart:sidePart,split:splitView,highlight:piece,hit:p=>{
  piece=p.c;tint(piece);describe(piece,p.sd,p.id)
  $('#picked').innerHTML=esc(nameOf(piece))+' '+btn('Ocultar','mask([piece])','soft')+btn('Aislar','isolate(piece)','soft')
 }})
 $('#picked').innerHTML=alone!=null?esc(nameOf(alone))+' '+btn('Restaurar','restoreView()','soft'):hidden.length?btn('Restaurar piezas','restoreView()','soft'):''
}
function surfaceInfo(i){
 const c=concepts[i]
 $('#picked').innerHTML=esc(c.n)+btn('Ficha','surfaceCard('+i+')','soft')
 $('#note').innerHTML='<div class="overline">Referencia superficial · '+(u.female?'Femenino':'Masculino')+'</div><h2>'+esc(c.n)+'</h2><p>'+esc(c.d)+'</p>'+btn('Ver región de referencia aislada','isolate('+i+')','soft')
}
function surfaceCard(i){popup(concepts[i].n,'<p>'+esc(concepts[i].d)+'</p><small>El punto indica una región aproximada sobre la piel. Los límites del despiece corresponden a un modelo distinto.</small>')}
function describe(i,side,mesh){
 const detailed=[/ojo|ocular|retina|óptico/,/corazón|ventrículo (izquierdo|derecho)|mitral|tricúspide/,/riñón/,/páncreas/,/hígado/,/vesícula biliar|colédoco/,/duodeno|yeyuno|íleon/,/bazo/,/vejiga urinaria/,/^timo$/, /rótula|tibia$|fémur$/, /pulmón|bronquios|tráquea/].findIndex(re=>re.test(nameOf(i).toLowerCase()))
 const c=concepts[i]
 $('#note').innerHTML=`<div class="overline">${esc(c.g)} ${side==='I'?'· Izquierda':side==='D'?'· Derecha':''}</div><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p>${c.f.map(([a,b])=>'<p><b>'+esc(a)+'</b> · '+esc(b)+'</p>').join('')}
 ${detailed>=0&&organ==null?btn('Disección · '+organGroups[detailed].title,'openOrgan('+detailed+')','primary wide'):''}
 <div class="frag">${btn('Enfocar','centerPiece('+i+')')+btn('Aislar','isolate('+i+')','soft')+btn('Ocultar','mask(['+i+'])')+btn('Contexto','selectPart('+i+')')+(mesh&&side?btn('Solo este lado','sidePart='+JSON.stringify(mesh)+';alone='+i+';drawAtlas()'):'')+btn(icon('volume-2')+' ES','speak('+i+')')+(latin[i]?btn('Latín','speak('+i+',true)'):'')}</div>`
}

function speak(i,la=false){
 if(!window.speechSynthesis)return toast('Este dispositivo no dispone de voz.')
 const t=new SpeechSynthesisUtterance(la?latin[i]:concepts[i].n)
 t.lang=la?'la':'es-CL'
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith(la?'la':'es'))
 if(!voice)return toast('Sin voz local disponible. '+t.text)
 t.voice=voice;speechSynthesis.cancel();speechSynthesis.speak(t)
}

function sexView(female){u.female=female;save();atlas(layers.includes('rep')||organ===12?'rep':'teg')}
function moveView(b){
 const on=b.classList.toggle('selected')
 b.textContent=on?'Girar':'Mover';window.panMode?.(on)
}
async function fullView(b){
 const v=$('#viewer')
 if(document.fullscreenElement)return document.exitFullscreen()
 if(v.classList.contains('maximized')){v.classList.remove('maximized');b.textContent='Pantalla completa';return}
 try{await v.requestFullscreen()}catch{v.classList.add('maximized')}
 b.textContent='Salir'
}
document.addEventListener('fullscreenchange',()=>{
 const b=$('#viewer .tools button:nth-child(2)')
 if(b&&!document.fullscreenElement)b.textContent='Pantalla completa'
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#viewer.maximized button:nth-child(2)')?.click()})

function skinTest(){
 const rows=bank.filter(q=>['502','502ab','503','506'].includes(q[5]?.file))
 selectLength('Piel y anexos',rows)
}
let showMarkers=true
function toggleMarkers(){showMarkers=!showMarkers;window.markerMode?.(showMarkers)}
