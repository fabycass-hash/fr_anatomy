const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const icon=k=>glyphs[k]||'',unique=a=>[...new Set(a)]
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const btn=(text,action,cls='')=>'<button class="'+cls+'" onclick="'+esc(action)+'">'+text+'</button>'
const row=(s,f,k='')=>btn(icon(k)+esc(s)+icon('chevron-right'),f,'option')
const tile=(k,title,sub,action)=>btn('<span class="boxicon">'+icon(k)+'</span><div><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></div>'+icon('chevron-right'),action,'tile')
const stat=(v,k)=>'<div class="stat"><strong>'+v+'</strong><small>'+k+'</small></div>'
const day=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
const read=(k,f={})=>JSON.parse(localStorage.getItem('fra:'+k)||'null')??f
const write=(k,v)=>localStorage.setItem('fra:'+k,JSON.stringify(v))
let alias=sessionStorage.frAlias||'visitante',tab=0,timer,toastTimer,screen=0,game,plan={}
function empty(){return {days:{},reviews:{},done:[],master:{},xp:0,correct:0,total:0,minutes:10,seconds:0,roles:{},seen:[],layers:['esq'],pinned:[],club:'',history:[]}}
let u=read('p:'+alias,empty())
const save=()=>write('p:'+alias,u)
const premium=()=>alias==='fr.castro'&&sessionStorage.frPro==='yes'||!!window.paid
const today=()=>u.days[day()]||{xp:0,time:0,count:0}
function streak(){let i=u.days[day()]?0:1,n=0;while(u.days[day(-i++)])n++;return n}
function week(p=u){let x=0;for(let i=0;i<=(new Date().getDay()+6)%7;i++)x+=p.days[day(-i)]?.xp||0;return x}
const league=()=>week()>=500?'Diamante':week()>=250?'Oro':week()>=100?'Plata':'Bronce'
const rank=()=>u.xp>=3000?'Cirujano':u.xp>=1000?'Residente':u.xp>=250?'Interno':'Estudiante'
const due=()=>Object.values(u.reviews).filter(r=>r.at<=Date.now())
const nameOf=i=>concepts[i].n
function toast(msg){$('output').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('output').textContent='',3400)}
function popup(title,content){modal.innerHTML='<div class="spread"><h2>'+esc(title)+'</h2>'+btn(icon('x'),'modal.close()','quiet')+'</div>'+content;if(!modal.open)modal.showModal()}
function chrome(){
 document.body.className=['night','big','contrast'].filter(k=>u[k]).join(' ')
 $('header').innerHTML='<div class="top">'+btn('<img src="logo.svg" alt=""><span>FR-<b>ANATOMY</b></span>','home()','brand')+'<div class="line"><span class="pill">'+icon('flame')+streak()+'</span><span class="pill">'+icon('zap')+today().xp+' XP</span>'+btn(icon(premium()?'crown':'user'),'login()','quiet')+'</div></div>'
 $('nav').innerHTML=tab<0?'':[['house','Inicio','home()'],['rotate-3d','Atlas','atlas()'],['book-open','Banco','library()'],['users','Social','social()'],['user','Perfil','profile()']].map(([i,t,f],n)=>btn(icon(i)+t,f,n===tab?'active':'')).join('')
 document.querySelectorAll('header button').forEach((b,i)=>b.setAttribute('aria-label',i?'Acceder a mi cuenta':'Inicio'))
 if(game)document.querySelectorAll('header button').forEach(b=>b.onclick=quit)
}
function show(html,t=tab){
 screen++;clearInterval(timer);clearScene();closeReader();modal.close();tab=t
 main.innerHTML=html;chrome();scrollTo(0,0)
}
function page(title,html,back='home()',t=tab){
 show('<div class="narrow">'+btn(icon('arrow-left')+' Volver',back,'back')+'<section class="panel"><h1>'+esc(title)+'</h1>'+html+'</section></div>',t)
}
function onboarding(n=0){
 const steps=[['¿Quién eres?',['Estudiante','Profesional','Curioso'],['graduation-cap','stethoscope','sparkles']],['¿Qué quieres aprender?',['Un sistema','Preparar un examen','Repasar'],['layers','clipboard-list','refresh-cw']],['¿Cuánto tiempo al día?',[5,10,15],['clock-3','target','zap']]]
 const [title,options,icons]=steps[n]
 show(`<div class="duo"><div class="flow"><div class="panel"><div class="overline">Tu plan personal · ${n+1} de 3</div><progress value="${n+1}" max="3"></progress><h1>${title}</h1><div class="list">${options.map((x,i)=>tile(icons[i],n===2?x+' minutos':x,[['Aprende paso a paso','Actualiza conocimientos','Descubre el cuerpo humano'],['Sigue el camino de aprendizaje','Practica casos clínicos','Vuelve a tus puntos débiles'],['Una sesión breve','Ritmo recomendado','Práctica intensiva']][n][i],'planChoice('+n+','+i+')')).join('')}</div></div>${btn(n?'Paso anterior':'Ya tengo cuenta',n?'onboarding('+(n-1)+')':'login()','quiet')}</div><section class="hero" style="min-height:325px"><div><div class="overline">Atlas 3D</div><h1>Aprende con las manos.</h1><p>Gira el modelo y explora el cuerpo por capas.</p></div><div class="model" id="intro"></div></section></div>`,-1)
 drawBody($('#intro'),{layers:[['esq','mus','ner'][n]],hero:true,angle:.32,close:true})
 window.planChoice=(step,i)=>{
  plan[['kind','goal','minutes'][step]]=options[i]
  if(step<2)return onboarding(step+1)
  Object.assign(u,plan);save();home()
 }
}
function home(){
 if(!u.kind)return onboarding()
 const first=u.lastModule??(u.goal==='Preparar un examen'?7:0)
 const recommended=modules.map((_,i)=>(i+first)%modules.length).find(m=>u.done.filter(s=>s.startsWith(m+'-')).length<25)??first
 const next=Array.from({length:25},(_,i)=>i).find(i=>!u.done.includes(recommended+'-'+i))??0
 const count=due().length
 show(`<div class="spread"><div><div class="overline">Plan de ${u.minutes} min · ${esc(u.kind)}</div><h1>Tu sesión de hoy</h1></div><span class="tag">${icon('trophy')}${league()}</span></div>
 <div class="duo"><div class="flow">
 ${tile('refresh-cw','Repaso inteligente',count?count+' objetivos pendientes':'Sin pendientes · Ver calendario','review()')}
 <section class="hero"><div><div class="overline">Módulo 0${recommended+1} · ${levels[Math.floor(next/5)]}</div><h1>${modules[recommended][0]}</h1><p>${modules[recommended][3].split('|')[next%5]}</p>${btn('Comenzar '+icon('arrow-right'),'lesson('+recommended+','+next+')','primary')}</div><div class="model" id="hero"></div></section>
 <section class="card"><div class="spread"><strong>Objetivo diario</strong><small>${Math.floor(today().time/60)} / ${u.minutes} min</small></div><progress value="${today().time}" max="${u.minutes*60}"></progress><div class="stats">${stat(streak(),'Días de racha')+stat(today().xp,'XP hoy')+stat(u.done.length+'/200','Lecciones')}</div></section>
 ${tile('timer','Contrarreloj','10 preguntas · 60 segundos','sprint()')}
 ${tile('layers','Juegos de práctica','Pares, etiquetas, tarjetas y recorridos','gamesMenu()')}
 ${premium()?'':btn('Patrocinio propio · Conoce Premium','plans()','soft wide')}
 </div><section class="card"><div class="overline">Tu recorrido</div><h2>Aprende por sistemas</h2><div class="path">${modules.map(([s,i],m)=>{
 const n=u.done.filter(k=>k.startsWith(m+'-')).length
 return btn('<span class="disc">'+icon(n===25?'check':i)+'</span><div><strong>'+s+'</strong><small>'+n+' / 25 lecciones</small></div>'+icon('chevron-right'),'moduleView('+m+')','node '+(n===25?'done':''))
 }).join('')}</div></section></div>`,0)
 drawBody($('#hero'),{layers:[modules[recommended][2]],close:true,angle:-.35,hero:true})
}
function moduleView(m){
 const [title,ic,layer,units]=modules[m]
 const n=u.done.filter(x=>x.startsWith(m+'-')).length
 const pending=Array.from({length:25},(_,i)=>i).find(i=>!u.done.includes(m+'-'+i))
 page(title,`<div class="spread"><span class="tag">${n}/25 lecciones</span>${btn(icon('download')+' Guardar','downloadModule('+m+')','soft')}</div><progress max="25" value="${n}"></progress><p>Completa una lección para desbloquear la capa de estudio. Aprueba con un mínimo del 60 % de aciertos.</p>
 ${pending==null?'<p>✓ Módulo completado</p>':btn('Continuar · '+units.split('|')[pending%5],'lesson('+m+','+pending+')','primary wide')}
 ${levels.map((lv,l)=>'<details '+(l===Math.floor((pending??24)/5)?'open':'')+'><summary>Nivel '+(l+1)+' · '+lv+'</summary><div class="list">'+units.split('|').map((unit,j)=>row(unit,'lesson('+m+','+(l*5+j)+')',u.done.includes(m+'-'+(l*5+j))?'circle-check':'play')).join('')+'</div></details>').join('')}
 ${labs.map(([mid,title],i)=>mid===m?row('Taller 3D · '+title,'labStart('+i+')','box'):'').join('')}
 ${btn('Banco del módulo · '+moduleBank[m].length,'library('+m+')','primary wide')}`,'home()',0)
}
function gamesMenu(){
 page('Juegos de práctica','<div class="list">'+labs.map(([,title],i)=>row('Taller 3D · '+title,'labStart('+i+')','box')).join('')+['Toca la estructura','Etiqueta','Flashcards 3D','Memoria y función','Casos clínicos','Ordena el trayecto','Contrarreloj','Duelo local'].map((s,i)=>row(s,'practice('+i+')',['hand','target','rotate-3d','puzzle','stethoscope','route','timer','swords'][i])).join('')+'</div>')
}
const assetPromises={}
async function assets(...files){
 for(const file of files)await (assetPromises[file]??=new Promise((ok,fail)=>{
 const s=document.createElement('script');s.src=file;s.onload=ok;s.onerror=()=>{delete assetPromises[file];fail(Error(file))};document.head.append(s)
 }))
}
function anatomy(){library()}
function choose(title,rows){selectLength(title,rows)}
async function openPdf(net){
 try{await assets('pdf.js');net?pathology():reader()}catch{toast('Descarga primero el visor PDF con conexión.')}
}
function library(m=-1){
 const filters=[['module','Módulo'],['family','Cuestionario'],['area','Región o tema'],['unit','Unidad'],['difficulty','Nivel']]
 show(`<div class="narrow"><div class="overline">Biblioteca · ${migrated.toLocaleString('es-CL')} preguntas de sabe</div><h1>Banco de anatomía</h1><div class="panel">
 <div class="grid">${filters.map(([id,t])=>'<label>'+t+'<select id="'+id+'"></select></label>').join('')}</div>
 <label>Buscar estructura<input id="term" type="search" placeholder="Ej. nervio mediano"></label>
 <label>Ejercicio visual<select id="labType"><option>Identificar</option><option>Localizar en láminas compatibles</option></select></label>
 <p id="count"></p><button id="begin" class="primary wide">Elegir duración</button>
 ${btn('Simulacro · 65 preguntas','exam()','soft wide')}
 </div><br><div class="list">${tile('book-open','Anatomía patológica','65 casos y 15 estaciones con tu PDF de Netter','openPdf(true)')+tile('layers','Mis láminas','Marca tu propio PDF o fotografía local','openPdf(false)')}</div></div>`,2)
 const get=[q=>modules[classify(q)][0],q=>q[0],q=>q[5]?.region||q[1],q=>q[8]||q[1],q=>q[5]?.level||((q[0]==='Atlas'||q[0]==='Profundización')?(q[10]?'Avanzado':'Básico'):['Básico','Intermedio','Avanzado'][q[6]-1]||'General')]
 function update(from=-1){
  let a=bank
  filters.forEach(([id],i)=>{
   const el=$('#'+id)
   if(i>from){
    el.innerHTML='<option value="">Todo</option>'+unique(a.map(get[i])).sort().map(x=>'<option>'+esc(x)+'</option>').join('')
    if(from<0&&i===0&&m>=0)el.value=modules[m][0]
    el.onchange=()=>update(i)
   }
   if(el.value)a=a.filter(q=>get[i](q)===el.value)
  })
  const terms=norm($('#term').value).split(' '),loc=$('#labType').selectedIndex
  a=a.filter(q=>(!loc||q[5]?.lab)&&terms.every(t=>norm([q[2],q[3][0],q[4],q[8]].join(' ')).includes(t)))
  $('#count').textContent=a.length+' preguntas disponibles · '+a.filter(q=>q[5]).length+' con imagen'
  $('#begin').disabled=!a.length
  $('#begin').onclick=()=>selectLength($('#module').value||'Anatomía',a,loc)
 }
 $('#term').oninput=$('#labType').onchange=()=>update(5)
 update()
}
