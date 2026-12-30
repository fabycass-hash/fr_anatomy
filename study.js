// One target per anatomical concept, independent of mesh count and laterality.
function studyCatalog(){
 const result=[],all=concepts.map((_,i)=>i)
 const ids=(s,re)=>all.filter(i=>concepts[i].s===s&&re.test(concepts[i].g))
 const zs=(...ks)=>ks.flatMap(k=>zoneSets[k].ids)
 const uniq=values=>[...new Set(values)]
 function add(group,title,values,opts={}){
  const list=uniq(values).filter((i,j,a)=>a.findIndex(k=>norm(nameOf(k))===norm(nameOf(i)))===j)
  result.push({group,title,ids:list,layers:uniq(list.map(i=>concepts[i].s)),...opts})
 }
 const plex=zs(7,85)
 const shoulder=[66,406,194,...zs(52),...ids('art',/Hombro|Cintura escapular/),578,579,562,984,907,908]
 const arm=[194,...zs(54),558,559,560,561,580,581,605,606,906,...ids('art',/Codo/)]
 const fore=[387,531,...zs(51,8,38),582,583,584,585,910]
 const hand=[...ids('esq',/^Mano/),...ids('art',/Mano|Muñeca/),...zs(50,20,23,26),995,996,997]
 const thigh=[129,346,...zs(53,63),563,564,565,590,591,607,931,932,933,1001,1004,...ids('art',/Cadera|Rodilla/)]
 const leg=[130,515,...zs(58,39),566,567,568,569,570,571,592,593,594,595,596,597,598,599,608]
 const foot=[...ids('esq',/^Pie/),...ids('art',/Tobillo/),...zs(49,21),572,573,577,600,601,602,603,604,1007,1008,1009]
 for(const [n,v] of [['Miembro superior',[...shoulder,...arm,...fore,...hand,...plex,...zs(1,43)]],['Hombro',shoulder],['Brazo',arm],['Antebrazo',fore],['Mano',hand],['Miembro inferior',[...thigh,...leg,...foot,...zs(3,9,27)]],['Muslo y cadera',thigh],['Pierna y rodilla',leg],['Pie',foot]])add(0,n,v,{side:'D'})
 add(1,'Médula · corte transversal',transverse23,{guide:'Relieve esquemático. Vista inicial con posterior arriba y anterior abajo. Las raíces se unen antes de dividirse en ramos mixtos.'})
 add(1,'Médula · segmentos C1–S4',organGroups[16].ids,{layers:organGroups[16].layers,guide:'De 31 segmentos, este despiece incluye 29. S5 y Co1 no están segmentados. El nivel medular no equivale al nivel vertebral.'})
 add(1,'Plexo braquial · trayectos',plex,{side:'D'})
 add(1,'Plexo braquial · conexiones',plexus23,{guide:'Esquema de C5 a T1. Sigue las divisiones hasta los fascículos y las ramas terminales. Los cruces a distinta profundidad no son uniones.'})
 add(1,'Encéfalo · superficie y profundidad',ids('ner',/^Encéfalo/))
 add(1,'Médula · los 31 segmentos',levels23,{guide:'Mapa esquemático de los 31 pares. La separación uniforme y las salidas laterales son simbólicas. No indica alturas vertebrales ni reproduce la trayectoria de las raíces.'})
 add(2,'Músculos del rostro',zs(56,61))
 add(2,'Cráneo y mandíbula',ids('esq',/^Cráneo/))
 add(2,'Cuello',[...zs(55),195,219,72,879,880,899,900,1015,1397,...ids('ner',/cuello/i)])
 add(2,'Cavidad oral y paladar',[...zs(77,78),1012,1013,1132,1367,...all.filter(i=>concepts[i].s==='mus'&&/gloso|palatino|milohioideo/.test(nameOf(i)))])
 add(2,'Órbita y músculos extraoculares',zs(79),{side:'D'})
 add(2,'Retina · células',retinal23,{guide:'Esquema simplificado. La luz entra por el lado de las células ganglionares. Se omiten interneuronas y conexiones laterales.'})
 add(3,'Sistema reproductor masculino',[79,80,86,109,179,365,416,500,1043,1044],{layers:['rep','uri']})
 add(3,'Sistema reproductor femenino',all.filter(i=>concepts[i].s==='rep'&&isFemale21(concepts[i])),{female:true})
 for(const [k,o] of organGroups.entries())if(k!==16)add(3,o.title,o.ids,{layers:o.layers,female:k===12,organ:k})
 for(const [j,z] of zoneSets.entries())if(z.ids.length>=2&&!['Levels23','Section23','Retina23','PlexusMap23'].includes(z.s))
  add(4,z.name,z.ids,{layers:z.files||[z.s],female:z.female,side:z.side,zone:j})
 for(const [key,rows] of Object.entries(boneRows)){
  const id=+key,marks=rows.filter(r=>Object.keys(r.points).length)
  if(marks.length)add(5,nameOf(id),[id],{marks,guide:'El centro del anillo indica el reparo aproximado. Si giras la pieza, usa Volver al reparo para recuperar la perspectiva inicial.'})
 }
 return result
}
const studyGroups=['Miembros','Neuroanatomía','Cabeza y cuello','Órganos y pelvis','Regiones del atlas','Reparos anatómicos']
let studyModels,studyState,studyGroup=0,studyEpoch=0
function studyHome(group=studyGroup){
 studyEpoch++
 studyState=null
 studyGroup=group
 studyModels??=studyCatalog()
 page('Estudiar estructuras','<p>Explora una región o identifica cada estructura en una prueba sin tiempo.</p><input type="search" id="studySearch" aria-label="Buscar modelo" placeholder="Buscar un modelo o una estructura" oninput="studyList()"><div class="frag">'+studyGroups.map((n,j)=>btn(n,'studyHome('+j+')',j===group?'primary':'soft')).join('')+'</div><div id="studyList" class="list"></div>','home()',3)
 studyList()
}
function studyList(){
 const term=norm($('#studySearch').value.trim())
 $('#studyList').innerHTML=studyModels.map((m,k)=>{
  if(term?!norm([m.title,...(m.marks?m.marks.map(r=>r.name):m.ids.map(nameOf))].join(' ')).includes(term):m.group!==studyGroup)return ''
  return row(m.title+' · '+(m.marks||m.ids).length,'studyOpen('+k+')','box')
 }).join('')||'<p>No se encontraron coincidencias.</p>'
}
function studyTargets(m){
 return (m.marks||m.ids).map((v,j)=>m.marks?{id:m.ids[0],name:v.name,mark:v,j}:{id:v,name:nameOf(v)})
}
function studyOpen(k,resume=false){
 if(!resume&&!quota27('study',true))return
 const m=studyModels[k]
 studyState={m,k,quizUsed:resume,targets:studyTargets(m),hidden:[],selected:null,side:m.side,only:false}
 show('<div id="studyPane"><div class="spread">'+btn('‹ Modelos','studyHome()','back')+'<strong>'+esc(m.title)+'</strong>'+btn('Ampliar','studyWide(this)','soft')+'</div><div class="studyGrid"><section><div id="studyBody" class="model"></div><div id="studyTools" class="frag"></div></section><section id="studyInfo" class="panel"></section></div></div>')
 studyPanel()
 return studyDraw()
}
function studyWide(b){
 const wide=$('#studyPane').classList.toggle('studyWide')
 b.textContent=wide?'Reducir':'Ampliar'
}
function studyPanel(){
 const s=studyState,m=s.m,t=s.selected,q=s.quiz
 $('#studyTools').innerHTML=btn('−','zoom3(1.3)')+btn('Centrar','reframe()')+btn('+','zoom3(.75)')+
 (q||m.marks?'':btn(s.only?'Ver conjunto':'Aislar','studyToggle("only")','soft')+btn('Ocultar','studyToggle("hide")','soft')+btn('Restaurar','studyToggle("reset")','soft'))+
 (m.group===0?btn(s.side==='D'?'Lado derecho':'Lado izquierdo','studyToggle("side")','soft'):'')
 if(t?.mark)$('#studyTools').insertAdjacentHTML('beforeend',btn('Volver al reparo','window.returnToLandmark?.()','primary'))
 else if(t&&!s.only&&!m.guide)$('#studyTools').insertAdjacentHTML('beforeend',opacityControl())
 const info=$('#studyInfo')
 if(q){
  info.innerHTML='<div class="overline">Identificación · '+(q.i+1)+' / '+q.deck.length+'</div><progress max="'+q.deck.length+'" value="'+q.i+'"></progress><h2>¿Qué '+(t.mark?'reparo señala el punto':'estructura está resaltada')+'?</h2><div id="studyOptions" class="list">'+q.options.map((n,i)=>btn(esc(n),'studyAnswer('+i+')','option')).join('')+'</div><div id="studyFeedback" aria-live="polite"></div>'
  return
 }
 const c=t&&atlasCard(t.id)
 const filters=m.group===0?'<label>Sistema<select onchange="studySystem(this.value)"><option value="">Todos</option>'+systems.filter(a=>m.ids.some(i=>concepts[i].s===a.k)).map(a=>'<option value="'+a.k+'" '+(s.system===a.k?'selected':'')+'>'+esc(a.n)+'</option>').join('')+'</select></label>':''
 info.innerHTML='<div class="overline">'+s.targets.length+' objetivos · '+(s.hidden.length?'Ocultos '+s.hidden.length:'Estudio libre')+'</div>'+
 filters+(m.guide?'<small>'+esc(m.guide)+'</small>':'')+
 (t?'<h2>'+esc(t.name)+'</h2><p>'+esc(t.mark?t.mark.info||'':c.d)+'</p>'+(!t.mark&&c.f.length?'<details><summary>Ficha anatómica</summary>'+c.f.map(([a,b])=>'<p><b>'+esc(a)+'</b> · '+esc(b)+'</p>').join('')+'</details>':''):'<p>Gira el modelo y toca una pieza o elígela en la lista.</p>')+
 '<div class="frag">'+btn('Prueba completa · '+s.targets.length,'studyStart()','primary')+(s.targets.length>10?btn('10 al azar','studyStart(10)','soft'):'')+'</div><input id="studyFilter" type="search" aria-label="Buscar pieza" placeholder="Filtrar estructuras" oninput="studyItems()"><div id="studyItems"></div>'
 studyItems()
}
function studySystem(key){
 const s=studyState
 s.system=key
 s.targets=studyTargets(s.m).filter(t=>!key||concepts[t.id].s===key)
 s.hidden=[];s.selected=null;s.only=false
 studyPanel()
 return studyDraw()
}
function studyItems(){
 const s=studyState,term=norm($('#studyFilter').value)
 $('#studyItems').innerHTML=s.targets.map((t,i)=>norm(t.name).includes(term)?btn(esc(t.name)+(s.hidden.includes(t.id)?' · oculta':''),'studyPick('+i+')',s.selected===t?'primary':'soft'):'').join('')
}
function studyPick(i){
 const s=studyState
 if(s.quiz||!s.targets[i])return
 s.selected=s.targets[i]
 s.hidden=s.hidden.filter(id=>id!==s.selected.id)
 studyPanel()
 return studyDraw()
}
function studyToggle(mode){
 const s=studyState
 if(mode==='side')s.side=s.side==='D'?'I':'D'
 else if(mode==='reset'){s.selected=null;s.only=false;s.hidden=[]}
 else if(!s.selected)return toast('Selecciona una estructura.')
 else if(mode==='only')s.only=!s.only
 else{
  if(s.hidden.length+1>=s.targets.length)return toast('Conserva una pieza visible.')
  s.hidden.push(s.selected.id);s.selected=null;s.only=false
 }
 studyPanel()
 return studyDraw()
}
async function studyDraw(){
 const s=studyState,m=s.m,t=s.selected,el=$('#studyBody'),epoch=++studyEpoch
 const mark=t?.mark,sd=mark&&Object.keys(mark.points)[0]
 const ids=mark?[t.id,...(mark.other?[mark.other]:[])]:s.only?[t.id]:s.targets.map(t=>t.id).filter(i=>!s.hidden.includes(i))
 const side=mark?sd:s.side
 const excluded=side?parts.filter(p=>p.sd&&p.sd!==side&&ids.includes(p.c)).map(p=>p.id):[]
 const layers=m.marks?[organrefs[m.ids[0]]?'OrganRefs':'Osteology']:m.layers
 const mode=$("#studyTools .opacity24 select")?.value
 el.studyIds=[]
 for(const b of document.querySelectorAll('#studyOptions button'))b.disabled=true
 await drawBody(el,{layers,ids,excluded,female:!!m.female,focus:mark||m.guide?null:t?.id,highlight:mark?null:t?.id,hit:p=>{
  if(!s.quiz&&!m.marks&&s===studyState)studyPick(s.targets.findIndex(x=>x.id===p.c))
 }})
 if(epoch!==studyEpoch||!el.isConnected)return
 if(!el.studyIds.length||t&&!el.studyIds.includes(t.id)){
  $('#studyInfo').innerHTML='<p>No se pudo cargar esta pieza. La pregunta no se puntuará.</p>'+btn('Volver al catálogo','studyHome()')
  return
 }
 if(mode)window.layerOpacity(mode)
 if(mark)focusLandmark(t.id,sd,mark)
 if(s.quiz&&!s.quiz.locked&&s.quiz.options.length<2){
  $('#studyInfo').innerHTML='<p>No hay otras estructuras comparables. Elige una región más amplia.</p>'+btn('Volver','studyOpen('+s.k+',true)')
  return
 }
 if(!s.quiz?.locked)for(const b of document.querySelectorAll('#studyOptions button'))b.disabled=false
}
function studyOptions(t,targets){
 const c=concepts[t.id],first=n=>norm(n).split(' ')[0]
 function rank(x){
  const other=concepts[x.id]
  return 8*(other.s===c.s)+4*(other.g===c.g)+2*(first(x.name)===first(t.name))
 }
 const extra=targets.length>=4?[]:studyModels.filter(m=>t.mark?m.marks&&concepts[m.ids[0]].s===c.s:!m.marks&&m.ids.includes(t.id)).flatMap(studyTargets)
 const candidates=shuffle([...targets,...extra]).sort((a,b)=>rank(b)-rank(a))
 const pool=new Map([[norm(t.name),t.name]])
 for(const x of candidates)if(!pool.has(norm(x.name))&&pool.size<4)pool.set(norm(x.name),x.name)
 return shuffle([...pool.values()])
}
function studyStart(limit,repeat){
 const s=studyState
 if(s.quizUsed&&!quota27('study',true))return
 s.quizUsed=true
 s.quiz={deck:shuffle(repeat||s.targets).slice(0,limit),i:0,miss:[]}
 s.only=false;s.hidden=[]
 return studyQuestion()
}
function studyQuestion(){
 const s=studyState,q=s.quiz
 s.selected=q.deck[q.i]
 q.locked=false
 q.options=studyOptions(s.selected,s.targets)
 studyPanel()
 if($('#studyPane').classList.contains('studyWide'))$('#studyPane').scrollTop=0
 else $('#studyPane').scrollIntoView({block:'start'})
 return studyDraw()
}
function studyAnswer(index){
 const s=studyState,q=s.quiz,t=s.selected
 if(q.locked)return
 q.locked=true
 const correct=q.options[index]===t.name
 if(!correct)q.miss.push(t)
 document.querySelectorAll('#studyOptions button').forEach((b,j)=>{
  b.disabled=true
  if(q.options[j]===t.name){b.classList.add('studyGood');b.prepend('✓ ')}
  else if(index===j){b.classList.add('studyBad');b.prepend('× ')}
 })
 $('#studyFeedback').innerHTML='<b>'+(correct?'Correcto':'Revisa esta estructura')+'</b><p>'+esc(t.mark?t.mark.info||t.name:atlasCard(t.id).d)+'</p>'+btn(q.i+1===q.deck.length?'Ver resultado':'Siguiente','studyNext()','primary wide')
}
function studyNext(){
 const s=studyState,q=s.quiz
 if(!q.locked)return
 if(++q.i<q.deck.length)return studyQuestion()
 $('#studyTools').replaceChildren()
 $('#studyInfo').innerHTML='<h2>'+result27(s.m.title,q.deck.length-q.miss.length,q.deck.length)+' · '+ (q.deck.length-q.miss.length)+' / '+q.deck.length+' aciertos</h2>'+
 (q.miss.length?'<p>'+q.miss.map(t=>esc(t.name)).join(' · ')+'</p>'+btn('Repasar errores','studyStart(undefined,studyState.quiz.miss)','primary'):'<p>Identificaste todas las piezas de la prueba.</p>')+btn('Volver a estudiar','studyOpen('+s.k+',true)','soft')
}

function opacityControl(){
 return '<label class="opacity24">Capas vecinas<select aria-label="Visibilidad de capas vecinas" onchange="window.layerOpacity?.(this.value)"><option value="auto">Automática</option><option value="1">Opacas</option><option value="0.5">Semitransparentes</option><option value="0.09">Muy tenues</option></select></label>'
}
