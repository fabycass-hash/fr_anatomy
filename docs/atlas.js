let showStudyLinks=false,atlasEpoch=0,activeReparo=null,zone=null,selectedMesh=null
let layers=['esq'],piece=null,hiddenStructures=[],splitView=false,alone=null,organ=null,sidePart=null
const modelTools=()=>'<div class="tools">'+btn('− Alejar','zoom3(1.33)')+btn('Centrar','cameraAction(()=>reframe())')+btn('+ Acercar','zoom3(.75)')+'</div>'
function canLayer(k){return premium()||k==='esq'}
function basicAtlas(){
 layers=['esq'];zone=organ=piece=alone=sidePart=null
 const ids=[194,387,531,66,406]
 show(`<div class="atlasTitle"><h1>Cuerpo Humano 3D</h1><span class="tag">Vista básica</span></div>
 <div class="duo"><section><div class="model" id="body3"></div>${modelTools()}</section>
 <article class="panel"><h2>Miembro superior</h2><p>Gira el modelo y toca uno de los cinco huesos para identificarlo.</p>
 <h3 id="previewName" aria-live="polite"></h3><div class="frag">${ids.map(i=>btn(nameOf(i),'previewBone('+i+')','soft')).join('')}</div>
 <p>Premium abre la exploración por sistemas, los despieces y el atlas de imagen médica.</p>${btn('Ver planes','plans()','primary wide')}</article></div>`,1)
 drawBody($('#body3'),{layers,ids,hit:p=>previewBone(p.c)})
}
function previewBone(i){tint(i);$('#previewName').textContent=nameOf(i)}
function enterAtlas(){
 u.female=false
 return atlas()
}
function atlas(layer,detail=null,region=null,mountOnly=false){
 if(!premium())return basicAtlas()
 if(!$('#viewer')){undoAtlas=[];redoAtlas=[];lastView=null;restoringView=null;wheelGroup=0}
 else if(!restoringView)snapshotView()
 hiddenMeshes=[]
 zone=region
 if(zone!=null)layers=zoneSets[zone].files||[zoneSets[zone].s]
 organ=detail
 hiddenStructures=zone===thyroidZone?[thyroidIds[2]]:organ===12?organGroups[12].ids.slice(26):[];splitView=false;alone=null;sidePart=null
 if(detail!=null){layers=organGroups[detail].layers;if(detail===12){u.female=true;save()}}
 else if(zone==null&&layers.some(k=>organFiles.includes(k)||['Visceral','skin'].includes(k)))layers=['esq']
 if(layer)layers=[layer]
 if(layer===undefined&&detail==null&&region==null)layers=systems.map(s=>s.k)
 layers=layers.filter(canLayer)
 if(!layers.length)layers=['esq']
 piece=selectedMesh=null
 if(restoringView)applyView()
 show(`<div class="atlasTitle"><h1>Cuerpo Humano 3D</h1>${btn('Imagen médica','sections()','soft')}</div>
 <div class="atlasSearch"><input id="search" type="search" placeholder="Buscar estructura, porción o reparo…" aria-label="Buscar en el atlas"><div id="results" class="list"></div></div>
 <div class="atlasLayout"><div class="atlasStage">
 <div id="viewer"><div class="historyBar"><button id="undo3" onclick="historyMove()">↶ Deshacer</button><button id="redo3" onclick="historyMove(true)">↷ Rehacer</button><button onclick="restoreView()">Restaurar</button><button class="wideTools" aria-pressed="false" onclick="toggleCinema(this)">Ampliar vista</button></div><div id="microTrail" aria-label="Ruta anatómica"></div><div class="viewport11"><div id="systemDock" role="group" aria-label="Sistemas visibles"></div><div class="model" id="body3"></div></div><div class="tools">${btn('Mover','moveView(this)')+btn('Pantalla completa','fullView(this)')+btn('−','cameraAction(()=>zoom3(1.35))')+btn('+','cameraAction(()=>zoom3(.74))')+btn('Centrar','cameraAction(()=>reframe())')}</div>
 <div class="angles">${['Anterior','Derecha','Posterior','Izquierda'].map((n,j)=>btn(n,'cameraAction(()=>turnBody('+(-j*Math.PI/2)+'))','quiet')).join('')}</div>
 <div id="picked" aria-live="polite"></div><article id="fullNote"></article></div>
 <div id="cuts"></div></div>
 <aside class="atlasSide">
 <div class="line">${btn('Masculino','sexView(false)',u.female?'':'selected')+btn('Femenino','sexView(true)',u.female?'selected':'')}</div>
 <label>Disección por órgano<select id="spec" onchange="openOrgan(Number(this.value))"><option value="-1">Cuerpo completo</option>${organGroups.map((o,i)=>'<option value="'+i+'" '+(i===organ?'selected':'')+'>'+o.title+'</option>').join('')}</select></label>
 <label>Región o territorio<select id="area3d" onchange="openZone(Number(this.value))"><option value="-1">Elegir territorio…</option>${zoneSets.map(({name,s},i)=>'<option value="'+i+'" '+(i===zone?'selected':'')+'>'+esc((systems.find(q=>q.k===s)?.n||'Despiece')+' · '+name)+'</option>').join('')}</select></label>
 <div class="panel" id="note"></div>
 <div class="spread"><h3>${organ==null?'Sistemas':organGroups[organ].title}</h3>${organ==null?btn('Ver órganos','organs()','soft'):btn('Volver','atlas()','soft')}</div>
 <div class="frag" id="layerButtons"></div>
 ${btn(icon('download')+' Guardar sin conexión','downloadLayers(filesFor(layers,u.female))','soft wide')}
 <small>${organ!=null?'Espécimen de referencia independiente · HRA.':u.female?'Superficie, vías urinarias y reproducción femeninas. Mama y pared pectoral adaptadas. Los demás sistemas utilizan una referencia común.':'BodyParts3D · Z-Anatomy · HRA'} Las referencias de superficie son aproximadas.</small>
 </aside></div>`,1)
 $('#search').oninput=searchAtlas
 if(mountOnly)return
 return drawAtlas()
}
function searchAtlas(){
 const query=norm($('#search').value).trim()
 if(!query){$('#results').innerHTML='';return}
 const match=t=>query.replace(/rotula/g,'patela').replace(/agujero/g,'foramen').replace(/apofisis/g,'proceso').replace(/muesca/g,'incisura').split(/\s+/).filter(w=>!['de','del','la','el'].includes(w)).every(w=>norm(t).replace(/rotula/g,'patela').replace(/agujero/g,'foramen').replace(/apofisis/g,'proceso').includes(w))
 const groups=zoneSets.map((z,i)=>match(z.name)?row('Territorio · '+z.name,'openZone('+i+')','layers'):'').join('')+organGroups.map((o,i)=>match(o.title)?row('Disección · '+o.title,'openOrgan('+i+')','layers'):'').join('')
 const found=concepts.map((c,i)=>[c,i]).filter(([c,i])=>(c.s!=='car'||primaryVessels.get(c.n)===i)&&match(c.n+' '+(c.s==='lin'?'ganglios ':'')+(latin[i]||'')+' '+' '+c.g))
 const guide=regionalGuide.map(([name],i)=>match(name)?row(name+' · Guía regional','showRegionalGuide('+i+')','book-open'):'').join('')
 const bones=Object.entries(boneGuide).flatMap(([id,rows])=>rows.map(([name],j)=>match(name+' '+nameOf(id)+' '+(boneRows[id][j]?.latin||''))?row(name+' · '+nameOf(id),'landmark('+id+','+j+',"D")','box'):'')).join('')
 $('#results').innerHTML=groups+bones+guide+found.map(([c,i])=>row(c.n+' · '+c.g,'isolate('+i+')',canLayer(c.s)?'box':'lock')).join('')+(!found.length&&!bones&&!groups&&!guide?'<p>Sin pieza individual para esta búsqueda.</p>':'')
}
function singleLayer(){if(organ!=null)return atlas('teg');atlas(piece!=null?concepts[piece].s:layers.at(-1))}
function organs(){
 const open=['res','dig','uri','car','lin','rep','end'].filter(canLayer)
 if(!open.length)return plans()
 layers=open;atlas(null)
}
function toggleLayer(k){
 if(!canLayer(k))return plans()
 if(layers.includes(k)&&layers.length===1)return toast('Mantén un sistema visible.')
 if(zone!=null||organ!=null)return atlas(k)
 layers=layers.includes(k)?layers.filter(a=>a!==k):[...layers,k]
 if(k==='teg'){
  const skin=u.female?614:455
  hiddenStructures=hiddenStructures.filter(i=>i!==skin)
  if(!layers.includes('teg'))hiddenStructures.push(skin)
 }
 if(layers.length===1&&k!=='teg'&&layers[0]==='teg')hiddenStructures=hiddenStructures.filter(i=>i!==(u.female?614:455))
 if(!visibleIds().some(i=>!hiddenStructures.includes(i)))hiddenStructures=hiddenStructures.filter(i=>!visibleIds().includes(i))
 if(!visibleIds().includes(piece)||(!layers.includes('teg')&&skinAppendages.includes(piece)))piece=selectedMesh=null
 const keep=alone==null&&!splitView
 alone=sidePart=null;splitView=false
 return drawAtlas(keep)
}
function openZone(i){
 if(!premium())return plans()
 if(i<0)return atlas()
 const z=zoneSets[i]
 if((z.files||[z.s]).some(k=>!canLayer(k)))return plans()
 if(z.female){u.female=true;save()}
 if(z.s==='rep'&&!z.female){u.female=false;save()}
 atlas(null,null,i)
}
function openOrgan(i){if(!premium())return plans();if(i<0)atlas();else atlas(null,i)}
function isolate(i,mesh=null){
 if(!premium())return plans()
 activeReparo=null
 const c=concepts[i]
 if(!canLayer(c.s))return plans()
 if(i===1596)return openZone(territoryIndex('Unión anorrectal y esfínteres'))
 if(i===70)return openZone(territoryIndex('Colon por segmentos'))
 if(i===1045)return openZone(thyroidZone)
 if(i===128)return openOrgan(0)
 if(c.s==='car'&&primaryVessels.get(c.n)!==i&&zone==null)i=primaryVessels.get(c.n)
 if(auricularRelief.includes(i)&&!visibleIds().includes(i))atlas(null,null,zoneSets.findIndex(z=>z.ids===auricularRelief&&z.side===(parts.find(p=>p.id===mesh)?.sd||'D')),true)
 else if(c.s==='Myology'&&!visibleIds().includes(i))atlas(null,null,territoryIndex(c.g),true)
 else if(!visibleIds().includes(i)&&c.organ!=null)atlas(null,c.organ,null,true)
 else if(!visibleIds().includes(i)){
  if(['teg','rep'].includes(c.s)&&i!==432)u.female=isFemale21(c)
  save();atlas(c.s,null,null,true)
 }
 $('#results').innerHTML='';$('#search').value=''
 sidePart=parts.find(p=>p.c===i&&zoneAllows(p)&&p.id===(mesh||selectedMesh))?.id||parts.find(p=>p.c===i&&zoneAllows(p))?.id||null
 hiddenMeshes=hiddenMeshes.filter(id=>id!==sidePart)
 selectedMesh=sidePart;piece=i;alone=i;hiddenStructures=hiddenStructures.filter(k=>k!==i);splitView=false;drawAtlas();describe(i);$('#viewer').scrollIntoView({block:'nearest'})
}
function visibleIds(){
 if(zone!=null)return zoneSets[zone].ids
 if(organ!=null)return organGroups[organ].ids
 return concepts.flatMap((c,i)=>layers.includes(c.s)&&!auricularRelief.includes(i)&&(c.s!=='car'||primaryVessels.get(c.n)===i)&&![70,350,353,128,1045,thyroidIds[2]].includes(i)&&!(i===1044&&layers.includes("uri"))&&(!['teg','rep'].includes(c.s)||i===432||isFemale21(c)===!!u.female)?[i]:[])
}
function zoneAllows(p){
 const side=zoneSets[zone]?.side
 return !side||!p.sd||side===p.sd
}
function mask(ids){
 const revealCord=ids.length===1&&ids[0]===557&&!hiddenStructures.includes(557)&&visibleIds().includes(gray23)
 const isolatedCord=revealCord&&alone===557
 if(revealCord)hiddenStructures=hiddenStructures.filter(i=>i!==gray23)
 const set=new Set(hiddenStructures),restore=ids.every(i=>set.has(i))
 ids.forEach(i=>restore?set.delete(i):set.add(i))
 if(visibleIds().every(i=>set.has(i)||(skinAppendages.includes(i)&&set.has(u.female?614:455))))return toast('Mantén al menos una pieza visible.')
 const keep=alone==null
 hiddenMeshes=hiddenMeshes.filter(id=>!parts.some(p=>p.id===id&&ids.includes(p.c)))
 hiddenStructures=[...set];alone=null;sidePart=null
 if(hiddenStructures.includes(piece)||(skinAppendages.includes(piece)&&set.has(u.female?614:455)))piece=selectedMesh=null
 if(isolatedCord){
  piece=alone=gray23
  selectedMesh=sidePart='CordGray23'
 }
 return drawAtlas(keep||isolatedCord)
}
function filterVessels(venous){
 const keep=new Set(parts.filter(p=>concepts[p.c].s==='car'&&(venous?/vein|vena|sinus|venous/i:/arter|aort|arterial|trunk|arteriole/i).test(p.en+' '+nameOf(p.c))).map(p=>p.c))
 hiddenStructures=visibleIds().filter(i=>!keep.has(i))
 piece=sidePart=alone=null;splitView=false;drawAtlas(true)
}
function restoreView(){
 hiddenMeshes=[];selectedMesh=null
 hiddenStructures=[];alone=null;sidePart=null;splitView=false;piece=null;drawAtlas()
}
function selectPart(i){
 selectedMesh=null
 if(!splitView&&layers.includes('teg')){
  const depth=[breastPlanes[0],breastPlanes[1],mammaryIds[2],mammaryIds[3],breastPlanes[2],breastPlanes[3]]
  const index=depth.indexOf(i)
  if(u.female&&index>=0){
   const hide=new Set(hiddenStructures)
   if(zone==null)hide.add(614)
   for(const id of depth.slice(0,index))hide.add(id)
   hiddenStructures=[...hide]
  }else if(zone===mammaryZone&&[68,467,18,348].includes(i)){
   hiddenStructures=[...new Set([...hiddenStructures,...depth,...mammaryIds.slice(0,2)])]
  }else if(zone==null&&layers.length>1&&concepts[i].s!=='teg'){
   layers=layers.filter(k=>k!=='teg')
  }
 }
 piece=i;hiddenStructures=hiddenStructures.filter(k=>k!==i);alone=null;sidePart=null;drawAtlas().then(()=>{if(piece===i)centerPiece(i)});describe(i);$('#viewer').scrollIntoView({block:'nearest'})
}
function drawAtlas(preserve=false){
 const ticket=++atlasEpoch
 if(!premium())return basicAtlas()
 if(activeReparo&&(alone!==activeReparo.id||sidePart!==activeReparo.mesh))activeReparo=null
 resetMicro()
 const pose=rememberView()
 $('#fullNote').replaceChildren()
 $('#picked').innerHTML=''

 const move=$('#viewer .tools button')
 if(!preserve){move.classList.remove('selected');move.textContent='Mover'}
 const hiddenSet=new Set(hiddenStructures)
 const noSkin=hiddenSet.has(u.female?614:455)||(zone==null&&organ==null&&layers.length>1&&!layers.includes('teg'))
 const pool=visibleIds().filter(i=>!(noSkin&&skinAppendages.includes(i)))
 const visible=pool.filter(i=>!hiddenSet.has(i))
 const toggle=(list,title)=>btn((list.every(i=>hiddenStructures.includes(i))?'Mostrar ':'Ocultar ')+title,'mask(['+list+'])','soft')
 $('#cuts').innerHTML='<div class="frag">'+(visible.length>1?btn(splitView?'Reunir':'Separar','alone=null;sidePart=null;splitView=!splitView;drawAtlas()'):'')+(organ===0?toggle(pool.slice(23,30),'músculos')+toggle(pool.slice(0,3),'conjuntiva'):'')+'</div><small>'+ (alone==null?visible.length:1)+' de '+pool.length+' estructuras visibles'+(splitView?' · Tamaños normalizados, sin escala':'')+'</small>'
 const shortcuts=[]
 if(organ===16||pool.includes(557)&&layers.length===1)$("#cuts").insertAdjacentHTML("beforeend",btn("Estudiar la médula","studyHome(1)","soft"))
 const links=alone==null&&!splitView?routeLinks(zone,visible):[]
 if(links.length){
  const notes=links.map(([a,b])=>esc(nameOf(a))+' → '+esc(nameOf(b))).join(' · ')
  $('#cuts').insertAdjacentHTML('beforeend','<p>Discontinuidades del modelo en '+notes+'. Las líneas turquesas discontinuas orientan el seguimiento. No indican la trayectoria medida del nervio.</p>'+btn(showStudyLinks?'Ocultar guías':'Mostrar guías de continuidad','showStudyLinks=!showStudyLinks;drawAtlas(true)','soft'))
 }
 if(zone===thyroidZone)$('#cuts').insertAdjacentHTML('beforeend',btn((hiddenStructures.includes(thyroidIds[2])?'Mostrar':'Ocultar')+' lóbulo piramidal · variante','mask(['+thyroidIds[2]+'])','soft'))
 const capsules=zoneSets[zone]?.capsules
 if(capsules?.length)$('#cuts').insertAdjacentHTML('beforeend',btn(capsules.every(i=>hiddenStructures.includes(i))?'Mostrar cápsula':'Retirar cápsula','mask(['+capsules+'])','soft'))
 if(zone===mammaryZone){
  const cover=breastPlanes.slice(0,2)
  $('#cuts').insertAdjacentHTML('beforeend','<div class="frag">'+btn(hiddenStructures.includes(cover[0])&&hiddenStructures.includes(cover[1])?'Cubrir glándula':'Exponer glándula','mask(['+cover+'])','primary')+'</div>')
 }
 if(zoneSets[zone]?.route){
  const {paths,s}=zoneSets[zone]
  const routes=paths||[['',...pool]]
  const intro=!paths?'':s==='lin'?'Rutas frecuentes de drenaje. Se representan grupos ganglionares. Los vasos colectores y sus variantes no están segmentados.':'Los troncos y sus divisiones convergen en fascículos. Los nervios finales son ramas paralelas. El mediano recibe dos raíces. Los fascículos lateral y medial aún carecen de malla propia.'
  const buttons=esc(intro)+routes.map(([title,...ids])=>'<section>'+(title?'<h4>'+esc(title)+'</h4>':'')+ids.map(i=>btn(esc(nameOf(i)),'selectPart('+i+')','soft')).join('')+'</section>').join('')
  $('#cuts').insertAdjacentHTML('beforeend','<details open><summary>Seguir el trayecto</summary><small>Elige un tramo para enfocarlo sin aislarlo. Las ramas forman una red. La lista incluye bifurcaciones y puede haber segmentos sin modelar.</small><div class="frag">'+buttons+'</div></details>')
 }
 if(zone===mammaryZone)$('#cuts').insertAdjacentHTML('beforeend','<p>Representación didáctica bilateral sobre el plano pectoral de referencia. La forma, el número y el trayecto de los lobulillos y conductos son esquemáticos.</p>')
 if(zoneSets[zone]?.ids===auricularRelief)$('#cuts').insertAdjacentHTML('beforeend','<small>Relieves de superficie del pabellón. Las áreas entre los parches no están segmentadas.</small>')
 if(zoneSets[zone]?.ids===auditoryChain)$('#cuts').insertAdjacentHTML('beforeend','<small>El tímpano transmite vibraciones al martillo, el yunque y el estribo. La cóclea participa en la audición y el vestíbulo en el equilibrio. El utrículo y el sáculo no tienen mallas independientes.</small>')
 if(zoneSets[zone]?.inferior)$('#cuts').insertAdjacentHTML('beforeend','<p>Vista inferior inicial. El paladar duro está formado por las apófisis palatinas de los maxilares y las láminas horizontales de los huesos palatinos. El paladar blando se continúa por detrás.</p>')
 if(zone==null&&organ==null&&layers.length===1&&['hearing','dig','vision','teg'].includes(layers[0])){
  const links=zoneSets.map((z,i)=>z.s===layers[0]&&(z.side||z.female&&u.female||z.inferior||z.name==='Oído interno'||z.name==='Oído medio')?btn(z.name,'openZone('+i+')','soft'):'')
  $('#cuts').insertAdjacentHTML('afterbegin','<div class="frag">'+links.join('')+'</div>')
 }
 if(layers.includes('lin'))shortcuts.push(btn('Interior del ganglio','openOrgan(14)','soft'),btn('Mostrar u ocultar marcadores','toggleMarkers()','soft')+'<small>Los puntos representan grupos ganglionares y no su tamaño.</small>')
 if(zone==null&&organ==null){
  if(layers.includes('teg'))shortcuts.push(btn('Mostrar u ocultar puntos','toggleMarkers()','soft'),btn('Mapa cutáneo de referencia','openZone('+zoneSets.findIndex(z=>z.s==='skin')+')','soft'))
  if(layers.includes('rep')&&u.female)shortcuts.push(btn('Ovarios, trompas y ligamentos','openOrgan(12)','primary'))
  for(let j=0;j<zoneSets.length;j++){
   const z=zoneSets[j]
   if((!z.female||u.female)&&layers.includes(z.s)&&z.s!=='skin'&&z.name!=='Arterias encefálicas'&&!(u.female&&z.s==='rep'&&!z.female))shortcuts.push(btn(z.name,'openZone('+j+')','soft'))
  }
 }
 if(layers.includes('vision'))shortcuts.push(btn('Ojo y músculos motores','openOrgan(0)','soft'),btn('Vasos orbitarios','openOrgan(18)','soft'))
 if(zone==null&&layers.includes('car'))shortcuts.push(btn('Solo arterias','filterVessels(false)','soft'),btn('Solo venas y senos','filterVessels(true)','soft'))
 if(zone==null&&layers.includes('dig'))shortcuts.push(btn('Intestino grueso y vasos','openOrgan(13)','soft'),btn('Segmentos del hígado','openOrgan(4)','soft'),btn('Colon por porciones','openZone(17)','soft'))
 if(zone==null&&layers.includes('res'))shortcuts.push(btn('Laringe','openZone(18)','soft'),btn('Faringe','openZone(19)','soft'))
 if(zone==null&&layers.includes('car'))shortcuts.push(btn('Arcos de la mano','openZone(20)','soft'),btn('Arcos del pie','openZone(21)','soft'))
 if(zone==null&&layers.includes('car'))shortcuts.push(btn('Arterias encefálicas','openZone('+territoryIndex('Arterias encefálicas')+')','soft'))
 if(organ===12)shortcuts.push(toggle(pool.slice(26),'ligamentos y pliegues'),btn('Anexos','hiddenStructures=visibleIds().filter((_,i)=>i<12||i>21);alone=piece=sidePart=null;drawAtlas()','soft'))
 if(organ!=null){
  const vessels=pool.filter(i=>concepts[i].s.startsWith('Blood_Vasculature_'))
  if(vessels.length&&vessels.length<pool.length)shortcuts.push(toggle(vessels,'vasos del órgano'),btn('Solo vasos','hiddenStructures=visibleIds().filter(i=>!concepts[i].s.startsWith("Blood_Vasculature_"));alone=piece=sidePart=null;drawAtlas()','soft'))
 }
 if(organ===4)shortcuts.push(btn('Segmentos hepáticos','hiddenStructures=visibleIds().filter((_,i)=>i<10||i>19);alone=piece=sidePart=null;drawAtlas()','soft'))
 if(zone!=null)shortcuts.push(btn('Volver al cuerpo','atlas('+JSON.stringify(systems.some(s=>s.k===layers[0])?layers[0]:'esq')+')','soft'))
 if(shortcuts.length)$('#cuts').insertAdjacentHTML('beforeend','<details '+(organ!=null?'open':'')+'><summary>Vistas y filtros · '+shortcuts.length+'</summary><div class="frag">'+shortcuts.join('')+'</div></details>')
 const list=()=>pool.map(i=>'<div class="partrow">'+btn(esc(nameOf(i)),'selectPart('+i+')',i===piece?'selected':'quiet')+btn('Aislar','isolate('+i+')','quiet')+btn(hiddenStructures.includes(i)?'Mostrar':hasSideHidden(i)?'Lados':'Ocultar','askHide('+i+')','soft')+'</div>').join('')
 const dock=$('#systemDock')
 showMarkers=layers.length===1
 dock.hidden=zone!=null||organ!=null||alone!=null
 dock.innerHTML=systems.map(({k,n})=>{
  const active=layers.includes(k)
  const label=n.replace(/^Sistema /,'').replace('Linfático e inmunitario','Linfático').replace('auditivo y vestibular','auditivo')
  return '<button title="'+esc(n)+'" aria-pressed="'+active+'" onclick="toggleLayer(\''+k+'\')"><i>'+(active?'✓':'')+'</i>'+esc(label)+'</button>'
 }).join('')+'<button onclick="atlas()">Todos</button>'
 const expanded=organ!=null||zone!=null||$('#layerButtons details')?.open
 const panel=$('#layerButtons')
 panel.innerHTML='<details class="wide"><summary>Despiece · '+pool.length+'</summary></details>'
 const details=panel.firstElementChild
 const fill=()=>{if(details.open&&details.childElementCount===1)details.insertAdjacentHTML('beforeend',list())}
 details.ontoggle=fill
 if(expanded){details.open=true;fill()}
 if(piece==null)$('#note').innerHTML='<h2>'+esc(zone!=null?zoneSets[zone].name:organ!=null?organGroups[organ].title:'Explora el cuerpo')+'</h2><p>Toca una pieza para aislarla, ocultarla o acercarla. Usa el despiece para ver estructuras profundas.</p>'
 const detail=activeReparo&&boneRows[alone][activeReparo.j]
 const adjacent=detail?.other
 const detailIds=adjacent?[alone,adjacent]:[alone]
 const omit=adjacent?parts.filter(p=>detailIds.includes(p.c)&&p.sd&&!detail.mid&&p.sd!==(activeReparo.sd||'D')).map(p=>p.id):hiddenMeshes
 const excluded=zoneSets[zone]?.side?[...omit,...parts.filter(p=>pool.includes(p.c)&&!zoneAllows(p)).map(p=>p.id)]:omit
 return drawBody($('#body3'),{links:showStudyLinks?links:[],linkSide:zoneSets[zone]?.side,inferior:zoneSets[zone]?.inferior&&!splitView,preserve,pose,excluded,slots:splitView?pool:null,skinHit:splitView?null:surfaceInfo,female:u.female,layers:detail?[organrefs[alone]?'OrganRefs':'Osteology']:layers,ids:alone!=null?detailIds:visible,onlyPart:adjacent?null:sidePart,split:splitView,highlight:piece,hit:pickMesh}).then(()=>{
  if(ticket!==atlasEpoch||!$('#body3')?.dataset.meshes)return
  if(pose&&piece===null)selectedMesh=null
  if(piece!=null){
   const available=parts.filter(p=>p.c===piece&&zoneAllows(p)&&!hiddenMeshes.includes(p.id)&&(!sidePart||p.id===sidePart))
   const m=available.find(p=>p.id===selectedMesh)||available[0]
   if(m){pickMesh(m,[],false);if(!detail)tint(piece,m.id)}
   if(pose&&piece!=null)describe(piece,m?.sd,m?.id)
   if(detail&&activeReparo){displayReparo();if(pose)restoreCamera(pose)}
   else if(alone!=null&&getMicroChildren(alone).length){
    $('#viewer').classList.add('specimen')
    if(bpSurfaces[alone])showSpecimen(alone)
    microHint(MICRO_TREE[alone])
   }
  }else $('#picked').innerHTML=hiddenStructures.length?btn('Restaurar piezas','restoreView()','soft'):'<small>Arrastra para girar · Pellizca para acercar · Toca para seleccionar</small>'
 })
}
function pickMesh(p,others=[],highlight=true){
 if(highlight&&!activeReparo&&alone===p.c&&getMicroChildren(p.c).length)return exploreInside(p.c)
 if(highlight&&lastView&&(piece!==p.c||selectedMesh!==p.id||activeReparo)){
  snapshotView()
  pushUndo(lastView)
 }
 if(lastView)lastView={...lastView,piece:p.c,selectedMesh:p.id,activeReparo:highlight?null:activeReparo}
 selectedMesh=p.id
 microTrail(p.c)
 piece=p.c
 if(highlight){activeReparo=null;tint(piece,p.id);$('#body3 .boneTarget')?.remove()}
 describe(piece,p.sd,p.id)
 const side=p.sd==='I'?' · Izquierda':p.sd==='D'?' · Derecha':''
 const sides=parts.filter(m=>m.c===piece&&zoneAllows(m)&&!hiddenMeshes.includes(m.id)&&m.sd&&(!sidePart||sidePart===m.id))
 const choices=unique([...sides,...others].map(m=>m.id)).filter(id=>id!==p.id)
 const options=choices.map(id=>{
  const m=parts.find(o=>o.id===id)
  return '<option value="'+esc(id)+'">'+esc(nameOf(m.c))+' '+esc(m.sd)+'</option>'
 }).join('')
 $('#picked').innerHTML=(alone!=null?btn('Mostrar todo','restoreView()','soft'):'')+'<strong>'+esc(nameOf(piece)+side)+'</strong><div class="actions">'+btn('Enfocar','cameraAction(()=>centerPiece(piece,'+JSON.stringify(p.id)+'))','primary')+(alone!=null?'':btn('Aislar','isolate(piece)','soft'))+microButton(piece)+btn('Ocultar','askHide(piece)','soft')+btn('Ficha','openDescription()','soft fichaBtn')+'</div>'+
 (options?'<select aria-label="Seleccionar otra estructura" onchange="chooseMesh(this.value)"><option value="">Otro lado o estructura en profundidad…</option>'+options+'</select>':'')+
 (boneGuide[piece]?'<select aria-label="Reparos" onchange="landmark(piece,Number(this.value),'+(p.sd==='I'?'&quot;I&quot;':'&quot;D&quot;')+')"><option disabled selected>Reparos y porciones…</option>'+boneGuide[piece].map(([name],j)=>'<option value="'+j+'">'+name+'</option>').join('')+'</select>':'')
}
const technicalField=/^(modelo|fuente geométrica|referencia|original|representación|alcance|geometría|fuente|reconstrucción didáctica|adaptación|dimensiones de la pieza)$/i
const technicalText=/\b(modelos?|representación|adaptación|geometría|mallas?|reconstrucción didáctica|referencia regional|Z-Anatomy|Visible Human|HRA|segmentación manual)\b/i
function atlasCard(i){
 const c=concepts[!u.female&&i===544?1044:i]
 if(u.female&&i===544)return {...c,n:'Uretra femenina',d:'Trayecto corto desde el cuello vesical hacia el vestíbulo vaginal, anterior a la vagina.',f:[]}
 const d=c.d.replace(/^Referencia regional de Z-Anatomy\..*/, '').split(/(?<=[.!?])\s+/).filter(t=>!technicalText.test(t)).join(' ')
 const f=c.f.filter(([k,v])=>!technicalField.test(k)&&!technicalText.test(v))
 return {...c,g:technicalText.test(c.g)?'':c.g,d,f}
}
function fullscreenInfo(i){
 const c=atlasCard(i)
 $('#fullNote').innerHTML='<h3>'+esc(c.n)+'</h3><p>'+esc(c.d)+'</p>'+c.f.map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join('')
 $('#fullNote').scrollTop=0
}
function openDescription(){
 popup(nameOf(piece),$('#note').innerHTML)
 modal.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>modal.close(),{capture:true}))
}
function chooseMesh(id){
 const m=parts.find(p=>p.id===id)
 if(!m)return
 pickMesh(m);centerPiece(m.c,id)
}
async function landmark(id,j,side){
 if(!premium())return plans()
 const row=boneRows[id][j]
 if(!row)return
 const system=concepts[id].s
 if(!layers.includes(system)||zone!=null||organ!=null)atlas(system,null,null,true)
 const sd=row.points[side]?side:Object.keys(row.points)[0]
 const mesh=parts.find(m=>m.c===id&&(m.sd||'')===sd)
 if(!mesh)return
 hiddenMeshes=[];piece=alone=id;sidePart=selectedMesh=mesh.id;hiddenStructures=[];splitView=false
 activeReparo={id,j,sd,mesh:mesh.id}
 $('#search').value='';$('#results').innerHTML=''
 await drawAtlas()
 $('#viewer')?.scrollIntoView({block:'nearest'})
}
function displayReparo(){
 const {id,j,sd}=activeReparo,row=boneRows[id][j]
 tint(null)
 focusLandmark(id,sd,row)
 const opposite=sd==='I'?'D':'I'
 const switchSide=sd&&row.points[opposite]&&!row.mid?btn('Cambiar de lado','landmark('+id+','+j+',"'+opposite+'")','soft'):''
 const type=row.other?'Contacto aproximado':row.manual?'Región orientativa':'Referencia Z-Anatomy'
 $('#picked').insertAdjacentHTML('afterbegin','<div class="landmark"><b>'+esc(row.name)+'</b> · '+type+'<p>'+esc(row.info)+'</p>'+switchSide+'</div>')
}
function surfaceInfo(i){
 fullscreenInfo(i)
 const c=atlasCard(i)
 $('#picked').innerHTML=esc(c.n)+btn('Ficha','surfaceCard('+i+')','soft fichaBtn')
 $('#note').innerHTML='<div class="overline">Referencia superficial · '+(u.female?'Femenino':'Masculino')+'</div><h2>'+esc(c.n)+'</h2><p>'+esc(c.d)+'</p>'+btn('Ver región de referencia aislada','isolate('+i+')','soft')
}
function surfaceCard(i){popup(atlasCard(i).n,'<p>'+esc(atlasCard(i).d)+'</p><small>El punto indica una región aproximada sobre la piel.</small>')}
function describe(i,side,mesh){
 fullscreenInfo(i)
 const detailed=[/colon|ciego$|apéndice vermiforme|recto$|intestino grueso/,/ganglio|nodo linfático/,/médula espinal/,/hueso coxal|^sacro$|^cóccix$/].findIndex(re=>re.test(nameOf(i).toLowerCase()))
 const reference=detailed>=0?13+detailed:[/ojo|ocular|retina|óptico/,/corazón|ventrículo (izquierdo|derecho)|mitral|tricúspide/,/riñón/,/páncreas/,/hígado/,/vesícula biliar|colédoco/,/duodeno|yeyuno|íleon/,/bazo/,/vejiga urinaria/,/^timo$/, /rótula|tibia$|fémur$/, /pulmón|bronquios|tráquea/].findIndex(re=>re.test(nameOf(i).toLowerCase()))
 const c=atlasCard(i)
 const target=[[/paladar|úvula|maxilar$|hueso palatino/,'Paladar duro y blando'],[/colon|intestino grueso/,'Colon por segmentos'],[/laringe/,'Laringe y cartílagos'],[/faringe/,'Faringe'],[/bronquio|pulmón/,'Árbol bronquial'],[/cerebral|encéfalo/,'Arterias encefálicas'],[/palmar/,'Arcos de la mano']].find(([re])=>re.test(c.n.toLowerCase()))
 $('#note').innerHTML=`<div class="overline">${esc(c.g)} ${side==='I'?'· Izquierda':side==='D'?'· Derecha':''}</div><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p>${c.f.map(([a,b])=>'<p><b>'+esc(a)+'</b> · '+esc(b)+'</p>').join('')}
 ${c.s==='lin'?zoneSets.map((z,j)=>z.s==='lin'&&z.paths&&z.ids.includes(i)&&(!side||z.side===side)?btn(esc(z.name),'openZone('+j+')','soft wide'):'').join(''):''}
 ${i===104||auditoryChain.includes(i)||auricularRelief.includes(i)?'<div class="frag">'+zoneSets.map((z,j)=>z.side&&z.s==='hearing'?btn(z.name,'openZone('+j+')','soft'):'').join('')+'</div>':''}
 ${[557,gray23].includes(i)?btn("Segmentos y corte transversal","studyHome(1)","soft wide"):""}
 ${target?btn(target[1],'openZone('+territoryIndex(target[1])+')','soft wide'):''}
 ${reference>=0&&organ==null?btn('Disección · '+organGroups[reference].title,'openOrgan('+reference+')','primary wide'):''}
 <div class="frag">${btn('Enfocar','cameraAction(()=>centerPiece('+i+'))')+btn('Aislar','isolate('+i+')','soft')+microButton(i)+btn('Ocultar','askHide('+i+')')+(mesh&&side?btn('Solo este lado','sidePart='+JSON.stringify(mesh)+';alone='+i+';drawAtlas()'):'')+btn(icon('volume-2')+' ES','speak('+i+')')+(latin[i]?btn('Latín','speak('+i+',true)'):'')}</div>`
}

function speak(i,la=false){
 if(!window.speechSynthesis)return toast('Este dispositivo no dispone de voz.')
 const t=new SpeechSynthesisUtterance(la?latin[i]:concepts[i].n)
 t.lang=la?'la':'es-CL'
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith(la?'la':'es'))
 if(!voice)return toast('Sin voz local disponible. '+t.text)
 t.voice=voice;speechSynthesis.cancel();speechSynthesis.speak(t)
}

function sexView(female){u.female=female;save();atlas(organ===12?'rep':zone!=null||organ!=null?undefined:null)}
function moveView(b){
 const on=b.classList.toggle('selected')
 b.textContent=on?'Girar':'Mover';window.panMode?.(on)
}
function toggleCinema(b){
 const active=$('#viewer').classList.toggle('cinema')
 b.setAttribute('aria-pressed',String(active))
 b.textContent=active?'Ver controles':'Ampliar vista'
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
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#viewer.maximized .tools button:nth-child(2)')?.click()})

let showMarkers=true
function toggleMarkers(){showMarkers=!showMarkers;window.markerMode?.(showMarkers)}
