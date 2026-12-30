const keyOf=t=>[t.type,t.i??t.id??t.m,t.loc||t.unit+1||0].join('-')
const labelOf=t=>t.i!=null?bank[t.i][3][0]:t.type==='case'?cases[t.m][2]:t.type==='order'?orders[t.m][0]:nameOf(t.id)
function access(){
 if(!premium()&&today().count>=1){plans();return false}
 return true
}
function pick(rows,n){
 const stems=new Set,lists=new Set,recency=new Map(u.seen.map((v,i)=>[bank[v],i]))
 return shuffle(rows).sort((a,b)=>(recency.get(a)??-1)-(recency.get(b)??-1)).filter(q=>{
  const list=[...q[3]].sort().join('|')
  if(stems.has(q[2])||(!q.context&&!q.medpix&&q[0]!=='Examen histológico'&&lists.has(list)))return false
  stems.add(q[2]);lists.add(list);return true
 }).slice(0,n)
}
const qTask=(q,loc=false)=>({type:'q',i:bank.indexOf(q),loc:!!(loc&&q[5]?.lab)})
function selectLength(title,qs,loc=false){
 const n=pick(qs,65).length
 const sizes=unique([10,30,65,n].filter(x=>x<=n))
 popup(title,'<p>Elige la duración. Tres errores terminan el test.</p><div class="list">'+sizes.map(x=>row(x+' preguntas','runSelection('+x+')','play')).join('')+'</div>')
 window.runSelection=x=>start(title,pick(qs,x).map(q=>qTask(q,loc)))
}
function freshGroup(key,values,n){
 u.played??={}
 const seen=u.played[key]||[]
 const next=shuffle(values).sort((a,b)=>seen.indexOf(a)-seen.indexOf(b)).slice(0,n)
 u.played[key]=[...seen.filter(x=>!next.includes(x)),...next]
 return next
}
function labStart(i){
 const [m,title,ids]=labs[i]
 start(title,shuffle(moduleBank[m].filter(q=>q.context===ids)).map(q=>qTask(q)))
}
function practice(i){
 if(i===7||i===0)return modelPractice(i?'name':'touch')
 if(!access())return
 if(i===6)return sprint()
 if(i===1)return start('Etiqueta',pick(bank.filter(q=>q[5]?.lab),5).map(q=>({type:'drag',i:bank.indexOf(q)})))
 if(i===4)return start('Casos clínicos',pick(clinicalDecks25.flat().map(i=>bank[i]),10).map(q=>qTask(q)),{clinicalSet:true})
 if(i===5)return start('Ordena el trayecto',freshGroup('order',orders.map((_,m)=>m),4).map(m=>({type:'order',m})))
 if(i===2)return start('Flashcards musculares',freshGroup('flash',concepts.flatMap((c,id)=>c.s==='mus'&&c.f.length?[id]:[]),6).map(id=>({type:'flash',id,ids:[id]})))
 if(i===3)return start('Memoria',freshGroup('pairs',course.map((_,i)=>i),3).map(unit=>{
  const ids=shuffle(modules[Math.floor(unit/5)][4][unit%5])
  return {type:'pairs',ids,id:ids[0],unit}
 }))

}
function sprint(){start('Contrarreloj',pick(bank,10).map(q=>qTask(q)),{seconds:60})}
function exam(){if(!premium())return plans();start('Simulacro de anatomía',pick(test26.filter(q=>q[0]==='Anatomía patológica'||q[0]==='Profundización'),65).map(q=>qTask(q)),{exam:true,seconds:3900})}
function review(){
 const rows=Object.values(u.reviews).sort((a,b)=>a.at-b.at)
 page('Repaso inteligente','<p>Tras un error volverás a practicar mañana. Al acertar, la siguiente revisión será en tres días y luego en siete. Un error reinicia el ciclo.</p>'+(due().length?btn('Repasar ahora · '+Math.min(due().length,10),'startReview()','primary wide'):'<p>Estás al día.</p>')+rows.map(r=>'<div class="spread"><p>'+esc(labelOf(r.task))+'</p><small>'+new Date(r.at).toLocaleDateString('es-CL')+'</small></div>').join(''))
}
function startReview(){start('Repaso',due().slice(0,10).map(r=>r.task))}
async function start(title,tasks,opts={}){
 if(!tasks.length)return toast('No hay ejercicios para esta selección.')
 if(!access())return
 modal.close()
 const ticket=screen
 if(tasks.some(t=>t.i!=null&&bank[t.i][5]&&!bank[t.i][5].plate)){
  try{await assets('volume.js','lab-media.js','atlas-media.js')}catch{return toast('Necesitas descargar las láminas primero.')}
 }
 if(ticket!==screen)return
 const d=today();d.count++;u.days[day()]=d;save()
 if(opts.lessonId&&reviewRoute())opts={...opts,reviewing:true,seconds:0}
 game={title,tasks,at:0,lives:3,xp:0,hits:0,wrong:[],combo:0,started:Date.now(),...opts}
 taskView()
}
function taskView(){
 const g=game,t=g.tasks[g.at];g.ref='';g.options=[]
 g.choice=null;g.done=false;g.task=t;g.mark=null;g.view=null
 if(!t)return finish()
 show(`<div class="narrow"><div class="spread">${btn(icon('x')+' Salir','quit()','quiet')}<b id="clock"></b><span class="hearts">${g.reviewing?'Revisión':g.clinicalSet?'Casos':g.lessonId?'Lección':g.exam?'Examen':'♥'.repeat(g.lives)}</span></div>
 <progress max="${g.tasks.length}" value="${g.at+1}"></progress>
 <section class="panel"><div class="spread"><small>${esc(g.title)} · ${g.at+1}/${g.tasks.length}</small><span class="tag">${g.xp} XP</span></div>
 <div id="exercise" style="margin-top:14px"></div><div aria-live="polite" id="feedback"></div></section></div>`,-1)
 if(g.seconds){
  function tick(){
   const s=Math.max(0,g.seconds-Math.floor((Date.now()-g.started)/1000))
   $('#clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
   if(!s){clearInterval(timer);finish(true)}
  }
  timer=setInterval(tick,250);tick()
  if(!game)return
 }
 const e=$('#exercise')
 if(t.type==='q'||t.type==='drag'){
  const q=bank[t.i];g.key=q[3][0];g.why=q[4];g.ref=q[9]
  g.options=shuffle(q[3])
  u.seen=[...u.seen.filter(i=>i!==t.i),t.i].slice(-3300)
  if(t.type==='drag')return dragTask(e,q)
  e.innerHTML='<h2>'+esc(t.loc?'Localiza · '+g.key:q[2])+'</h2>'+(t.loc?labFigure(q,g.options):visual(q))+buttons(t.loc?'ABCD'.split(''):g.options)
  if(q.medpix){
   const cut=q[2].indexOf('¿')
   const heading=e.querySelector('h2')
   heading.textContent=q[2].slice(cut)
   const vignette=document.createElement('p')
   vignette.textContent=q[2].slice(0,cut).trim()
   heading.before(vignette)
  }
  if(q.target!=null){
   g.mark=q.target
   const context=q.unit!=null?studyScene(q.target,q.context,q.unit):q.context
   g.view={highlight:q.station?q.target:null,focus:q.station?q.target:null,female:q.target>=615&&q.target<=618,layers:unique(context.map(i=>concepts[i].s)),ids:context,angle:g.master?Math.random()*6:.12}
   e.querySelector('h2').insertAdjacentHTML('afterend','<div class="model stage" id="stage"></div>'+lessonTools26())
   drawBody($('#stage'),g.view)
  }
 }else if(t.type==='order')orderTask(e,t)
 else if(t.type==='pairs')pairTask(e,t)
 else{
  const clinical=t.type==='case',c=clinical?cases[t.m]:null,id=clinical?c[0]:t.id
  const preset=t.modelIndex==null?null:(studyModels??=studyCatalog())[t.modelIndex]
  const item=atlasCard(id),ids=clinical?[id]:t.ids
  const regional=preset?.ids||(['touch','name'].includes(t.type)?regionalPractice(id,studyScene(id,ids,t.unit)):ids)
  g.key=clinical?c[2]:item.n
  g.why=clinical?c[5]:[item.d,...item.f.filter(([k])=>['Acción','Inervación','Función','Articula con'].includes(k)).slice(0,2).map(([k,v])=>k+' · '+v)].filter(Boolean).join(' ')
  g.ref=clinical?'Caso didáctico · imagen anatómica de referencia':preset?.title||item.g
  const cue=t.unit!=null?modules[t.m][3].split('|')[t.unit%5]:''
  const prompt=clinical?c[1]:t.type==='touch'?'Localiza en el modelo · '+item.n:t.type==='flash'?'Recuerda su función y sus relaciones':'¿Qué estructura está resaltada?'+(cue?' · '+modules[t.m][3].split('|')[t.unit%5]:'')
  const opts=clinical?c.slice(2,5):t.type==='name'?studyOptions({id,name:item.n},regional.map(i=>({id:i,name:nameOf(i)}))):[item.n]
  g.options=shuffle(opts)
  e.innerHTML='<h2>'+esc(prompt)+'</h2><div class="model stage" id="stage"></div>'+lessonTools26()+'<div id="below"></div>'
  const below=$('#below')
  if(t.type==='flash'){
   below.innerHTML='<h3>'+esc(item.n)+'</h3>'+btn('Girar tarjeta','flip()','primary wide')
   window.flip=()=>{below.innerHTML='<p>'+esc(item.d)+'</p>'+item.f.map(([a,b])=>'<p><b>'+esc(a)+'</b> · '+esc(b)+'</p>').join('')+'<div class="actions">'+btn('Repasar','grade(false)')+btn('Lo sabía','grade(true)','primary')+'</div>'}
  }else if(t.type!=='touch')below.innerHTML=buttons(g.options)
  else below.innerHTML='<p>Arrastra para girar y pellizca para ampliar. En modo Desplazar, vuelve al giro para responder. En estructuras pares puedes tocar cualquiera de los dos lados.</p>'+(item.s==='esq'?'':btn('Separar piezas','separate(this)','soft wide'))
  const context=clinical?studyScene(id,modules[t.m][4][0]):t.type==='flash'?ids:!preset&&item.s==='esq'?skeletonIds:regional
  if(t.type==='name')below.insertAdjacentHTML('beforeend',opacityControl())
  g.view={layers:preset?.layers||unique(context.map(i=>concepts[i].s)),female:!!preset?.female,excluded:preset?.side?parts.filter(p=>p.sd&&p.sd!==preset.side).map(p=>p.id):[],focus:t.type==='name'&&!preset?.guide?id:null,ids:context,angle:g.master?1.2+Math.random()*4:.12,highlight:t.type==='touch'?null:id,hit:p=>{if(t.type==='touch'&&game===g&&g.task===t&&!g.done){if(p.c!==id)g.why='Seleccionaste '+nameOf(p.c)+'. '+g.why;grade(p.c===id)}}}
  g.mark=id
  drawBody($('#stage'),g.view)
 }
}
function separate(b){
 if(game.done)return
 const v=game.view
 v.split=!v.split
 b.textContent=v.split?'Restaurar posición anatómica':'Separar piezas'
 drawBody($('#stage'),v)
}
function buttons(opts){return '<div class="list">'+opts.map((s,i)=>btn('<b>'+'ABCD'[i]+'</b> '+esc(s),'answer('+i+')','option ans')).join('')+'</div>'}
function answer(i){if(game&&!game.done){game.choice=i;grade(game.options[i]===game.key)}}
function dragTask(e,q){
 const {pins,size:[w,h],lab}=q[5]
 e.innerHTML='<h2>Etiqueta · '+esc(game.key)+'</h2><p>Arrastra el nombre al punto o tócalo.</p><div id="board" style="position:relative"></div>'+btn(esc(game.key),'','primary wide drag')
 const board=$('#board')
 board.innerHTML=labFigure(q,game.options)
 board.querySelector('figcaption').remove()
 const label=e.querySelector('.drag')
 label.onpointerdown=ev=>{
  label.setPointerCapture(ev.pointerId)
  const x=ev.clientX,y=ev.clientY
  label.style.cssText='position:relative;z-index:3;touch-action:none;opacity:.7'
  label.onpointermove=v=>label.style.transform='translate('+(v.clientX-x)+'px,'+(v.clientY-y)+'px)'
  label.onpointercancel=()=>label.style.cssText=''
  label.onpointerup=v=>{
   label.style.cssText='';label.onpointermove=null
   const pos=Array.from(board.querySelectorAll('.pin')).map((b,i)=>{const r=b.getBoundingClientRect();return [Math.hypot(v.clientX-r.left-r.width/2,v.clientY-r.top-r.height/2),i]}).sort((a,b)=>a[0]-b[0])
   if(pos[0][0]<36)answer(pos[0][1])
  }
 }
 label.style.touchAction='none'
}
function orderTask(e,t){
 const [stem,...order]=orders[t.m]
 game.key=order.join(' → ');game.why='El recorrido sigue el sentido indicado.'
 const a=shuffle(order),selected=[]
 function render(){
  e.innerHTML='<h2>'+esc(stem)+'</h2><div class="field">'+esc(selected.map(i=>a[i]).join(' → ')||'Toca las piezas en orden')+'</div><div class="frag">'+a.map((s,i)=>selected.includes(i)?'':btn(esc(s),'place('+i+')')).join('')+'</div>'+btn('Deshacer','undo()','quiet')+(selected.length===a.length?btn('Comprobar','checkOrder()','primary wide'):'')
 }
 window.place=i=>{selected.push(i);render()};window.undo=()=>{selected.pop();render()}
 window.checkOrder=()=>grade(selected.every((x,i)=>a[x]===order[i]))
 render()
}
function pairTask(e,t){
 const clue=i=>t.unit==null?concepts[i].d:cues[t.unit][modules[Math.floor(t.unit/5)][4][t.unit%5].indexOf(i)]
 const cards=shuffle(t.ids.slice(0,3).flatMap(i=>[[i,nameOf(i)],[i,clue(i)]]))
 const matched=new Set()
 let first=null,misses=0
 game.key=t.ids.slice(0,3).map(nameOf).join(' · ')
 game.why=t.ids.slice(0,3).map(i=>nameOf(i)+' · '+clue(i)).join(' / ')
 e.innerHTML='<h2>Une cada pieza con su ficha</h2><div class="challenge">'+cards.map(([id,s],i)=>btn(esc(s),'pair('+i+')')).join('')+'</div>'
 window.pair=i=>{
  if(game.done||i===first||matched.has(i))return
  const nodes=e.querySelectorAll('button')
  if(first===null){first=i;nodes[i].classList.add('selected');return}
  nodes[first].classList.remove('selected')
  if(cards[first][0]===cards[i][0]){
   for(const j of [first,i]){matched.add(j);nodes[j].disabled=true;nodes[j].classList.add('good')}
   if(matched.size===cards.length)grade(!misses)
  }else{misses++;toast('No coinciden. Prueba otra pareja.')}
  first=null
 }
}
function grade(ok){
 const g=game
 if(!g||g.done)return
 g.done=true
 const t=g.task,key=keyOf(t),d=today()
 u.total++
 if(ok){
  u.correct++;g.hits++;g.combo++
  const xp=10+Math.min(5,g.combo-1)
  g.xp+=xp;d.xp+=xp;u.xp+=xp
  if(t.i!=null&&bank[t.i].target!=null){const id=bank[t.i].target;u.master[id]=(u.master[id]||0)+1}
  if(t.id!=null&&['name','touch'].includes(t.type))u.master[t.id]=(u.master[t.id]||0)+1
  const review=u.reviews[key]
  if(review&&review.at<=Date.now()){
   review.step++
   if(review.step>=3)delete u.reviews[key]
   else review.at=afterDays([1,3,7][review.step])
  }
 }else{
  if(!g.exam&&!g.reviewing&&!g.clinicalSet&&!g.lessonId)g.lives--
  g.combo=0;g.wrong.push(g.key)
  u.reviews[key]={step:0,task:t,at:afterDays(1)}
 }
 u.days[day()]=d
 save()
 if(t.type==='drag'||t.loc)$('.labFrame').outerHTML=labFigure(bank[t.i])
 if(g.view){
  const layerControl=$('#exercise .opacity24 select');if(layerControl)layerControl.value='auto'
  if($('#stage')?.dataset.meshes)window.tint?.(g.mark)
  drawBody($('#stage'),{...g.view,preserve:true,solved:true,split:false,highlight:g.mark,focus:g.mark,hit:null})
 }
 document.querySelectorAll('#exercise .ans').forEach((b,i)=>{b.disabled=true;if(g.options[i]===g.key)b.classList.add('good');else if(i===g.choice)b.classList.add('bad')})
 const last=g.at+1===g.tasks.length||!g.lives
 $('#feedback').innerHTML=`<section class="feedback ${ok?"success":"retry"}"><h3>${ok?'✓ Correcto · Racha '+g.combo:'✕ Para repasar mañana'}</h3><b>${esc(g.key)}</b><p>${esc(g.why)}</p>${t.i!=null&&bank[t.i].medpix?source25(bank[t.i]):'<small>'+esc(g.ref)+'</small>'}${btn(last?'Ver resumen':'Continuar','next()','primary wide')}${btn('Reportar pregunta','report()','quiet')}</section>`
 $('.hearts').textContent=g.reviewing?'Revisión':g.clinicalSet?'Casos':g.lessonId?'Lección':g.exam?'Examen':'♥'.repeat(g.lives)
 $('#feedback').scrollIntoView({block:'nearest'})
 if(g.seconds&&!last&&g.seconds===60)setTimeout(()=>{if(game===g&&g.task===t&&g.done)next()},650)
}
function afterDays(n){let d=new Date();d.setDate(d.getDate()+n);return d.setHours(0,0,0,0)}
function next(){if(!game?.done)return;game.at++;if(!game.lives||game.at===game.tasks.length)finish();else taskView()}
function quit(){popup('¿Salir de la sesión?',btn('Continuar','modal.close()','primary wide')+btn('Salir y guardar resultado','finish(false,true)','wide'))}
function finish(timeout=false,exit=false){
 const g=game;if(!g)return
 clearInterval(timer)
 const goal=g.clinicalSet ? .8 : g.lessonId ? .7 : .6
 const passed=!timeout&&!exit&&g.lives>0&&g.done&&(!g.lessonId||g.hits>=Math.ceil(g.tasks.length*goal))
 const seconds=Math.min(g.seconds||1800,Math.round((Date.now()-g.started)/1000))
 const d=today();d.time+=seconds;u.days[day()]=d;u.seconds+=seconds
 if(passed){
  // La clave de respuesta es independiente del identificador de lección.
  if(g.lessonId&&!u.done.includes(g.lessonId)){u.done.push(g.lessonId);u.lastModule=g.m}
  if(g.m===6)u.layers=unique([...u.layers,'rep','end']);if(g.m===5)u.layers=unique([...u.layers,'lin']);if(g.m===0)u.layers=unique([...u.layers,'teg'])
  if(g.m!=null)u.layers=unique([...u.layers,...modules[g.m][4].flat().map(id=>concepts[id].s),modules[g.m][2]])
 }
 u.history.unshift({title:g.title,hits:g.hits,total:g.tasks.length,date:day(),xp:g.xp,passed})
 u.history=u.history.slice(0,150);save()

 game=null
 page(timeout?'Tiempo agotado':exit?'Sesión guardada':passed?'¡Sesión completada!':g.lives?'Repite la unidad · Meta '+Math.round(goal*100)+' %':'Sin corazones',`
 <p>${esc(g.title)}</p><div class="stats">${stat(g.hits+'/'+g.tasks.length,'Aciertos')+stat('+'+g.xp,'XP')+stat(seconds+' s','Tiempo')}</div><br>
 ${passed&&g.lessonId?'<p>✓ Etapa superada · '+completed(g.m)+' / '+routeKeys(g.m).length+'</p>':''}
 ${g.wrong.length?'<h3>Vuelven mañana</h3><ul>'+g.wrong.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}
 ${g.lessonId?btn(passed?'Seguir el recorrido':'Volver a la unidad','moduleView('+(passed?nextModule():g.m)+')','soft wide'):''}
 ${btn('Ir al inicio','home()','primary wide')}`,'home()',0)
 syncProgress()
}

// Prefer small regional assemblies. Keep each lesson's target and learning objective.
function regionalPractice(id,base){
 const system=concepts[id].s
 studyModels??=studyCatalog()
 const choices=studyModels.filter(m=>!m.marks&&!m.female&&!m.side?.includes('I')&&
  m.ids.includes(id)&&m.ids.length>=4&&m.ids.length<=85&&
  m.layers.every(k=>systems.some(s=>s.k===k)))
 const regional=choices.map(m=>m.ids.filter(i=>concepts[i].s===system))
  .filter(a=>a.length>=4).sort((a,b)=>b.filter(i=>base.includes(i)).length-a.filter(i=>base.includes(i)).length||a.length-b.length)[0]
 return regional||base
}
function modelPractice(type){
 studyModels??=studyCatalog()
 const available=studyModels.slice(0,41).filter(m=>m.ids.length>=5&&!m.marks)
 page(type==='touch'?'Toca la estructura':'Reconoce la estructura','<p>Elige una región. Cada intento propone hasta diez objetivos distintos.</p><div class="list">'+available.map(m=>row(m.title,'practiceModel('+studyModels.indexOf(m)+',"'+type+'")','box')).join('')+'</div>','gamesMenu()')
}
function practiceModel(k,type){
 const m=studyModels[k]
 if(!m||!['touch','name'].includes(type))return
 const deck=freshGroup('model'+k,m.ids,10).map(id=>({id,type,ids:m.ids,modelIndex:k}))
 start(m.title,deck)
}

function lessonTools26(){
 return `<div class="lessonControls">
 <button onclick="togglePan26(this)" aria-pressed="false">Desplazar</button>
 <button onclick="reframe()">Centrar</button>
 <button onclick="this.textContent=$('#exercise').classList.toggle('large26')?'Reducir':'Ampliar'">Ampliar</button>
 <div><button aria-label="Alejar" onclick="zoom3(1.22)">−</button>
 <button aria-label="Rotar a la izquierda" onclick="lessonOrbit26(-.35,0)">↶</button>
 <button aria-label="Inclinar arriba" onclick="lessonOrbit26(0,-.3)">↑</button>
 <button aria-label="Inclinar abajo" onclick="lessonOrbit26(0,.3)">↓</button>
 <button aria-label="Rotar a la derecha" onclick="lessonOrbit26(.35,0)">↷</button>
 <button aria-label="Acercar" onclick="zoom3(.82)">+</button></div></div>`
}
function togglePan26(b){
 const pan=b.getAttribute('aria-pressed')!=='true'
 panMode(pan)
 b.textContent=pan?'Volver a girar':'Desplazar'
 b.setAttribute('aria-pressed',String(pan))
}
