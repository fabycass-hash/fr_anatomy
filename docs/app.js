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
const remembered=read('rememberSession',null)
if(!sessionStorage.frAlias&&remembered){sessionStorage.frAlias=remembered.n;sessionStorage.frPro=remembered.pro||''}
let alias=sessionStorage.frAlias||'visitante',tab=0,timer,toastTimer,screen=0,game,plan={}
function empty(){return {days:{},reviews:{},done:[],master:{},xp:0,correct:0,total:0,minutes:10,seconds:0,roles:{},seen:[],layers:['esq'],pinned:[],history:[]}}
let u=read('p:'+alias,empty())
const save=()=>write('p:'+alias,u)
const premium=()=>(alias==='fr.castro'&&sessionStorage.frPro==='yes'||sessionStorage.frPro==='lifetime'&&alias!=='fr.castro')
const today=()=>u.days[day()]||{xp:0,time:0,count:0}
function streak(){let i=u.days[day()]?0:1,n=0;while(u.days[day(-i++)])n++;return n}
function week(p=u){let x=0;for(let i=0;i<=(new Date().getDay()+6)%7;i++)x+=p.days[day(-i)]?.xp||0;return x}

const rank=()=>u.xp>=3000?'Cirujano':u.xp>=1000?'Residente':u.xp>=250?'Interno':'Estudiante'
const due=()=>Object.values(u.reviews).filter(r=>r.at<=Date.now())
const nameOf=i=>concepts[i].n
function toast(msg){$('output').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('output').textContent='',3400)}
function popup(title,content){modal.innerHTML='<div class="spread"><h2>'+esc(title)+'</h2>'+btn(icon('x'),'modal.close()','quiet')+'</div>'+content;localize27(modal);if(!modal.open)modal.showModal()}
function chrome(){
 document.body.className=['night','big','contrast'].filter(k=>u[k]).join(' ')
 $('header').innerHTML='<div class="top">'+btn('<img src="logo.svg" alt=""><span>FR-<b>HumanBody3D</b></span>','home()','brand')+'<div class="line"><span class="pill">'+icon('flame')+streak()+'</span><span class="pill">'+icon('zap')+today().xp+' XP</span>'+btn(icon(premium()?'crown':'user'),'login()','quiet')+'</div></div>'
 $('nav').innerHTML=tab<0?'':[['house','Inicio','home()'],['rotate-3d','3D','enterAtlas()'],['book-open','Test','library()'],['box','Estudiar','studyHome()'],['user','Perfil','profile()'],['layers','TC','sections()']].map(([i,t,f],n)=>btn(icon(i)+t,f,n===tab?'active':'')).join('')
 document.querySelectorAll('header button').forEach((b,i)=>b.setAttribute('aria-label',i?'Acceder a mi cuenta':'Inicio'))
 if(game)document.querySelectorAll('header button').forEach(b=>b.onclick=quit)
}
function show(html,t=tab){
 screen++;clearInterval(timer);clearScene();closeReader();modal.close();tab=t
 main.innerHTML=html;chrome();localize27(main);localize27($('header'));localize27($('nav'));scrollTo(0,0)
}
function page(title,html,back='home()',t=tab){
 show('<div class="narrow">'+btn(icon('arrow-left')+' Volver',back,'back')+'<section class="panel"><h1>'+esc(title)+'</h1>'+html+'</section></div>',t)
}
function onboarding(n=0){
 const steps=[['¿Quién eres?',['Estudiante','Profesional','Curioso'],['graduation-cap','stethoscope','sparkles']],['¿Qué quieres aprender?',['Un sistema','Preparar un examen','Repasar'],['layers','clipboard-list','refresh-cw']],['¿Cuánto tiempo al día?',[5,10,15],['clock-3','target','zap']]]
 const [title,options,icons]=steps[n]
 show(`<div class="duo"><div class="flow"><div class="panel">${n===0?languagePicker27():''}<div class="overline">Tu plan personal · ${n+1} de 3</div><progress value="${n+1}" max="3"></progress><h1>${title}</h1><div class="list">${options.map((x,i)=>tile(icons[i],n===2?x+' minutos':x,[['Aprende paso a paso','Actualiza conocimientos','Descubre el cuerpo humano'],['Sigue el camino de aprendizaje','Practica casos clínicos','Vuelve a tus puntos débiles'],['Una sesión breve','Ritmo recomendado','Práctica intensiva']][n][i],'planChoice('+n+','+i+')')).join('')}</div></div>${btn(n?'Paso anterior':'Ya tengo cuenta',n?'onboarding('+(n-1)+')':'login()','quiet')}</div><section class="hero" style="min-height:325px"><div><div class="overline">Cuerpo Humano 3D</div><h1>Explora el cuerpo humano</h1><p>Gira el modelo y explora el cuerpo por capas.</p></div><div class="model" id="intro"></div></section></div>`,-1)
 drawBody($('#intro'),{layers:[['esq','mus','ner'][n]],hero:true,angle:.32,close:true})
 window.planChoice=(step,i)=>{
  plan[['kind','goal','minutes'][step]]=options[i]
  if(step<2)return onboarding(step+1)
  Object.assign(u,plan);save();home()
 }
}
function home(){
 if(!u.kind)return onboarding()
 const recommended=nextModule(),id=pendingId(recommended)
 const count=due().length
 show(`<div class="spread"><div><div class="overline">Plan de ${u.minutes} min · ${esc(u.kind)}</div><h1>Tu sesión de hoy</h1></div><span class="tag">${week()} XP esta semana</span></div>
 <div class="duo"><div class="flow">
 ${tile('refresh-cw','Repaso inteligente',count?count+' objetivos pendientes':'Sin pendientes · Ver calendario','review()')}
 <section class="hero"><div><div class="overline">Etapa ${route.indexOf(recommended)+1} · ${completed(recommended)}/${routeKeys(recommended).length}</div><h1>${modules[recommended][0]}</h1><p>${id?titleOf(id):'Recorrido completado'}</p>${id?pathButton(recommended,id,'Comenzar '+icon('arrow-right'),'primary'):btn('Repasar','review()','primary')}</div><div class="model" id="hero"></div></section>
 <section class="card"><div class="spread"><strong>Objetivo diario</strong><small>${Math.floor(today().time/60)} / ${u.minutes} min</small></div><progress value="${today().time}" max="${u.minutes*60}"></progress><div class="stats">${stat(streak(),'Días de racha')+stat(today().xp,'XP hoy')+stat(route.reduce((n,m)=>n+completed(m),0)+'/'+route.flatMap(routeKeys).length,'Lecciones')}</div></section>
 ${tile("box","Estudiar estructuras","Exploración 3D y pruebas de identificación","studyHome()")}
 ${tile("rotate-3d","Cuerpo Humano 3D","Sistemas, regiones y órganos","enterAtlas()")}
 ${tile("layers","Cuerpo Humano en Imagen Médica","TC axial, coronal y sagital","sections()")}
 ${tile('timer','Evaluación cronometrada','Elige tema, preguntas y duración','sprint()')}
 ${tile('layers','Práctica interactiva','Pares, etiquetas, tarjetas y recorridos','gamesMenu()')}
 ${premium()?'':btn('Ver funciones Premium','plans()','soft wide')}
 </div><section class="card"><div class="overline">Tu recorrido</div><h2>Aprende por sistemas</h2><div class="path">${route.map(m=>{
 const [s,i]=modules[m],n=completed(m),total=routeKeys(m).length,open=openModule(m)
 return btn('<span class="disc">'+icon(!open?'lock':n===total?'check':i)+'</span><div><strong>'+s+'</strong><small>'+n+' / '+total+' lecciones'+(open?'':' · Bloqueado')+'</small></div>'+icon('chevron-right'),'moduleView('+m+')','node '+(!open?'locked':n===total?'done':''))
 }).join('')}</div></section></div>`,0)
 drawBody($('#hero'),{layers:[modules[recommended][2]],close:true,angle:-.35,hero:true})
}
function gamesMenu(){
 page('Práctica interactiva','<div class="list">'+labs.map(([,title],i)=>row('Taller 3D · '+title,'labStart('+i+')','box')).join('')+['Toca la estructura','Etiqueta','Flashcards 3D','Memoria y función','Casos clínicos','Ordena el trayecto','Contrarreloj','Reconoce la estructura'].map((s,i)=>row(s,'practice('+i+')',['hand','target','rotate-3d','puzzle','stethoscope','route','timer','box'][i])).join('')+'</div>')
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
const testSearch26=new WeakMap()
function searchable26(q){
 if(!testSearch26.has(q))testSearch26.set(q,norm([q[2],q[3][0],q[4],q[8]].join(' ')))
 return testSearch26.get(q)
}
function library(m=-1){
 const filters=[['module','Módulo'],['family','Cuestionario'],['area','Región o tema'],['unit','Unidad'],['difficulty','Nivel']]
 show(`<div class="narrow"><div class="overline">Test · ${test26.length.toLocaleString('es-CL')} preguntas</div><h1>Biblioteca de exámenes</h1><div class="panel">
 <div class="frag">${btn('Miología aplicada','selectLength("Miología aplicada",test26.filter(q=>q[0]==="Miología aplicada"))','soft')+btn('Histología','library(8)','soft')+btn('Ojo y órbita','eyeTest()','soft')+btn('Fundamentos','library(0)','soft')+btn('Todos','library()','quiet')}</div>
 <div class="grid">${filters.map(([id,t])=>'<label>'+t+'<select id="'+id+'"></select></label>').join('')}</div>
 <label>Buscar estructura<input id="term" type="search" placeholder="Ej. nervio mediano"></label>
 <label>Ejercicio visual<select id="labType"><option>Identificar</option><option>Localizar en láminas compatibles</option></select></label>
 <p id="count"></p><button id="begin" class="primary wide">Elegir duración</button>
 ${btn('Simulacro · 65 preguntas','exam()','soft wide')}
 </div><br><div class="list">${tile('book-open','Anatomía patológica','65 casos y 15 estaciones','openPdf(true)')+tile('layers','Mis láminas','Marca tu propio PDF o fotografía local','openPdf(false)')}</div></div>`,2)
 const get=[q=>modules[classify(q)][0],q=>q[0],q=>q[5]?.region||q[1],q=>q[8]||q[1],q=>q[5]?.level||((q[0]==='Atlas'||q[0]==='Profundización')?(q[10]?'Avanzado':'Básico'):['Básico','Intermedio','Avanzado'][q[6]-1]||'General')]
 function update(from=-1){
  let a=test26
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
  a=a.filter(q=>(!loc||q[5]?.lab)&&terms.every(t=>!t||searchable26(q).includes(t)))
  $('#count').textContent=a.length+' preguntas disponibles · '+a.filter(q=>q[5]||q.context).length+' con imagen'
  $('#begin').disabled=!a.length
  $('#begin').onclick=()=>selectLength($('#module').value||'Anatomía',a,loc)
 }
 $('#term').oninput=$('#labType').onchange=()=>update(5)
 update()
}
