let layers=['esq'],piece=null
const modelTools=()=>'<div class="tools">'+btn('− Alejar','zoom3(1.33)')+btn('Centrar','reframe()')+btn('+ Acercar','zoom3(.75)')+'</div>'
function canLayer(k){return k==='teg'||premium()||u.layers.includes(k)}
function atlas(layer){
 if(layer)layers=[layer]
 layers=layers.filter(canLayer)
 if(!layers.length)layers=['esq']
 piece=null
 show(`<div class="spread"><h1>Atlas 3D</h1>${btn(icon('download')+' Guardar','downloadLayers(layers)','soft')}</div><input id="search" type="search" placeholder="Buscar estructura · ej. nervio mediano" aria-label="Buscar en el atlas"><div id="results" class="list"></div>
 <div class="duo"><div><div id="viewer"><div class="model" id="body3"></div><div class="tools">${btn('Mover','moveView(this)')+btn('Pantalla completa','fullView(this)')}</div>${modelTools()}<small>Un dedo para girar o mover · Dos para desplazar y acercar</small></div><div class="line">${btn('Masculino','sexView(false)',u.female?'':'selected')+btn('Femenino','sexView(true)',u.female?'selected':'')}</div><small>Superficie y aparato reproductor específicos. Otras capas compartidas. Alineación aproximada entre fuentes.</small><div class="line">${btn('Solo esta capa','singleLayer()')+btn('Cuerpo completo','atlas("esq")')}</div></div>
 <div class="flow"><div class="panel" id="note"><h2>Explora el cuerpo</h2><p>Gira con un dedo, acerca con dos y toca cualquier pieza para abrir su ficha.</p><small>${parts.length} piezas · ${concepts.length} fichas · BodyParts3D, Z-Anatomy y HRA</small></div>
 <div class="card"><div class="spread"><h3>Capas</h3>${btn('Ver órganos','organs()','soft')}</div><div class="frag" id="layerButtons"></div><small>Activa o retira capas. Completa lecciones o usa Premium para ampliar el atlas.</small></div></div></div>`,1)
 $('#search').oninput=searchAtlas
 drawAtlas()
}
function searchAtlas(){
 const query=norm($('#search').value).trim()
 if(!query){$('#results').innerHTML='';return}
 const match=t=>query.split(' ').every(w=>norm(t).includes(w))
 const found=concepts.map((c,i)=>[c,i]).filter(([c,i])=>match(c.n+' '+(latin[i]||''))).slice(0,8)
 const refs=bank.filter(q=>match(q[3][0])||match(q[4])).slice(0,4)
 $('#results').innerHTML=found.map(([c,i])=>row(c.n,'isolate('+i+')',canLayer(c.s)?'box':'lock')).join('')+refs.map(q=>row('Ficha · '+(q[4]||q[3][0]).slice(0,75),'studyRef('+bank.indexOf(q)+')','book-open')).join('')+(!found.length?'<p>Sin malla individual para esta búsqueda.</p>':'')
}
function studyRef(i){const q=bank[i];popup('Ficha del banco','<p>'+esc(q[2])+'</p><strong>'+esc(q[3][0])+'</strong><p>'+esc(q[4])+'</p><small>'+esc(q[9])+'</small>')}
function singleLayer(){atlas(piece!=null?concepts[piece].s:layers.at(-1))}
function organs(){
 const open=['res','dig','uri','car','lin','rep','end'].filter(canLayer)
 if(!open.length)return plans()
 layers=open;atlas()
}
function toggleLayer(k){
 if(!canLayer(k))return plans()
 if(layers.includes(k)&&layers.length===1)return
 layers=layers.includes(k)?layers.filter(a=>a!==k):[...layers,k];piece=null
 atlas()
}
function isolate(i){
 const c=concepts[i]
 if(!canLayer(c.s))return plans()
 $('#results').innerHTML='';$('#search').value=''
 if(['teg','rep'].includes(c.s)&&!!u.female!==c.g.startsWith('Visible Human Female')){
  u.female=!u.female;save();atlas()
 }
 layers=[c.s];piece=i;drawAtlas([i]);describe(i)
}
function drawAtlas(ids){
 const move=$('#viewer .tools button')
 move.classList.remove('selected');move.textContent='Mover' 
 $('#layerButtons').innerHTML=systems.map(s=>btn((canLayer(s.k)?'':icon('lock'))+s.n,'toggleLayer("'+s.k+'")',layers.includes(s.k)?'selected':'')).join('')
 drawBody($('#body3'),{female:u.female,layers,ids,hit:p=>{piece=p.c;tint(piece);describe(piece,p.sd)}})
}
function describe(i,side){
 const c=concepts[i]
 $('#note').innerHTML=`<div class="overline">${esc(c.g)} ${side==='I'?'· Izquierda':side==='D'?'· Derecha':''}</div><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p>${c.f.map(([a,b])=>'<p><b>'+esc(a)+'</b> · '+esc(b)+'</p>').join('')}
 <div class="line">${btn('Enfocar','centerPiece('+i+')')+btn('Aislar','isolate('+i+')','soft')+btn('Contexto','tintWhenReady('+i+')')+btn(icon('volume-2')+' ES','speak('+i+')')+(latin[i]?btn('Latín','speak('+i+',true)'):'')}</div>`
}
function tintWhenReady(i){const el=$('#body3');drawBody(el,{layers,highlight:i,hit:p=>{piece=p.c;tint(piece);describe(piece,p.sd)}})}
function speak(i,la=false){
 if(!window.speechSynthesis)return toast('Este dispositivo no dispone de voz.')
 const t=new SpeechSynthesisUtterance(la?latin[i]:concepts[i].n)
 t.lang=la?'la':'es-CL'
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith(la?'la':'es'))
 if(!voice)return toast('Sin voz local disponible. '+t.text)
 t.voice=voice;speechSynthesis.cancel();speechSynthesis.speak(t)
}

function sexView(female){u.female=female;save();atlas(layers.includes('rep')&&canLayer('rep')?'rep':'teg')}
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
