const accounts=()=>read('accounts',[])
const admin=()=>alias==='fr.castro'&&premium()
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
function login(){
 popup('Cuenta local',`<p>Perfil actual · ${esc(alias)}</p>
 <form id="auth" class="list" autocomplete="on"><input name="username" value="${esc(read('rememberUser',''))}" required autocomplete="username" autocapitalize="none" placeholder="Usuario" pattern="[A-Za-z0-9_.]{3,30}|mj,nelidow" aria-label="Usuario"><input name="password" autocomplete="current-password" type="password" placeholder="Clave" required minlength="8" aria-label="Clave"><label class="remember"><input type="checkbox" id="remember" ${read('rememberUser','')?'checked':''}> Recordar cuenta y mantener sesión</label><small>Solo en dispositivos privados. Para autocompletar la clave, usa el gestor de contraseñas del dispositivo.</small><small id="error" role="alert"></small><button class="primary">Ingresar</button><button value="new">Crear cuenta gratuita</button></form>${alias==='visitante'?'':btn('Cerrar sesión',"switchTo('visitante')",'wide')}`)
 $('#auth').onsubmit=async e=>{
  e.preventDefault()
  const [a,b]=e.target.elements,n=a.value.toLowerCase().replace(/^mj,nelidow$/,'mj.nelidow'),password=b.value,create=e.submitter?.value==='new'
  const err=s=>$('#error').textContent=s,encode=x=>new TextEncoder().encode(x)
  if(!crypto.subtle)return err('Se necesita HTTPS o localhost.')
  const keep=$('#remember').checked
  const list=accounts(),grant=lifetimeAccounts[hex(await crypto.subtle.digest('SHA-256',encode(n)))]
  const item=grant||list.find(x=>x.n===n)
  if(['__proto__','constructor','prototype'].includes(n)&&create||n==='visitante'||create&&(item||n==='fr.castro'))return err('Alias reservado.')
  if(n==='fr.castro'){
   if(hex(await crypto.subtle.digest('SHA-256',encode(n+':'+password)))!==ownerHash)return err('Clave incorrecta.')
  }else{
   const salt=item?.salt||hex(crypto.getRandomValues(new Uint8Array(16)))
   const key=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits'])
   const hash=hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encode(salt),iterations:grant?310000:180000,hash:'SHA-256'},key,256))
   if(create){
    const current=accounts()
    if(current.some(a=>a.n===n))return err('Alias reservado.')
    write('accounts',[...current,{n,salt,hash}])
   }
   else if(!item||hash!==item.hash)return err('Verifica tu usuario y clave.')
  }
  if(keep&&window.PasswordCredential&&navigator.credentials?.store){
   try{navigator.credentials.store(new PasswordCredential({id:n,password})).catch(()=>{})}catch{}
  }
  switchTo(n,grant?'lifetime':n==='fr.castro'?'yes':'',keep)
 }
}
function switchTo(n,pro='',keep=false){
 sessionStorage.frPro=pro
 write('rememberSession',keep?{n,pro}:null)
 if(n!=='visitante')write('rememberUser',keep?n:'')
 else navigator.credentials?.preventSilentAccess?.().catch(()=>{})
 connection=null;sessionStorage.frAlias=n;layers=["esq"];piece=null
 alias=n;plan={};u=read('p:'+n,empty());home()
}
function plans(){
 popup('Elige tu plan',`<h3>Gratis</h3><p>Una lección diaria y vista básica de cinco huesos del miembro superior. El cupo se renueva a medianoche.</p><h3>Premium</h3><p>Lecciones ilimitadas, todos los sistemas y despieces disponibles, TC y simulacro sin anuncios.</p><b>$4.990 CLP al mes · $29.900 CLP al año</b><p>Licencia institucional por alumno. Compras aún no habilitadas.</p>${btn('Ingresar','login()','primary wide')}`)
}
function toggleSetting(k){u[k]=!u[k];save();profile()}
function profile(){
 const mastered=Object.keys(u.master).filter(i=>u.master[i]>=2),bones=mastered.filter(i=>concepts[i].s==='esq')
 page('Mi perfil',`<div class="spread"><h2>${esc(alias)}</h2><span class="tag">${premium()?'Premium':'Gratis'}</span></div>
 <p>${icon('user')} ${rank()} · ${u.xp} XP · Liga ${league()}</p>
 <div class="stats">${stat(Math.round(100*u.correct/(u.total||1))+'%','Precisión')+stat(mastered.length,'Dominadas')+stat(Math.round(u.seconds/60),'Minutos')}</div>
 <h3>Logros</h3><p>${streak()>=7?'✓ ':''}${streak()}/7 días seguidos · ${bones.length>=100?'✓ ':''}${bones.length}/100 huesos</p>
 <details><summary>Mi colección · ${u.layers.length} sistemas estudiados</summary><p>${systems.filter(s=>u.layers.includes(s.k)).map(s=>s.n).join(' · ')}</p>${mastered.map(i=>esc(nameOf(i))).join(', ')||'Acierta dos veces para dominar una estructura.'}</details>
 <h3>Actividad reciente</h3>${u.history.slice(0,5).map(h=>'<p>'+esc(h.title)+' · '+h.hits+'/'+h.total+' · +'+h.xp+' XP</p>').join('')||'Empieza tu primera lección.'}
 <h3>Preferencias</h3><div class="list">${[['night','Modo oscuro'],['contrast','Modo daltónico'],['big','Texto grande']].map(([k,n])=>row((u[k]?'✓ ':'')+n,"toggleSetting('"+k+"')")).join('')}
 ${row('Cambiar plan de estudio','onboarding()')+row('Cuenta y acceso','login()')+row('Planes','plans()')+row('Descargar para uso sin conexión','downloadLayers(systems.map(s=>s.k))','download')}
 ${cloud.url?row(connection?"Desvincular":"Sincronizar progreso","connectCloud()"):""}${admin()?row('Administración','manage()'):''}</div>
 <h3>Privacidad y fuentes</h3><p>Tu alias, verificador de clave, preferencias, informes y progreso quedan en este navegador. Los perfiles locales comparten clasificaciones, clases y retos. Quien controle el dispositivo puede consultar o modificar estos datos. Evita información personal. Borrar los datos del sitio elimina los registros. El alojamiento recibe las solicitudes de archivos. No hay rastreo publicitario.</p>
 <p><a href="privacy.html">Política de privacidad y eliminación</a> · <a href="terms.html">Términos de uso</a></p>
 ${alias==='visitante'?'':btn('Eliminar cuenta local','confirmRemoval()','soft wide')}
 <small>Fabian R. Castro · BodyParts3D © DBCLS y niuxito/human-body · <a href="CREDITS.txt">Fuentes y licencias</a>. Material de estudio sujeto a revisión, sin validez diagnóstica.</small>`,'home()',4)
}
const members=()=>['fr.castro',...accounts().map(a=>a.n)]
const shared=k=>read(k,[])
function report(){
 const note=prompt('Describe el problema sin incluir datos personales.')
 if(note){write('reports',[...shared('reports'),{owner:alias,key:keyOf(game.task),note:note.slice(0,400),answer:game.key}]);toast('Guardado para revisión local.')}
}
function manage(){
 if(!admin())return
 const teachers=shared('teachers')
 page('Administración local','<h3>Profesores</h3>'+accounts().map(({n},i)=>row((teachers.includes(n)?'✓ ':'')+n,'promote('+i+')')).join('')+'<h3>Reportes</h3>'+shared('reports').map((r,i)=>'<p>'+esc(r.key+' · '+r.answer+' · '+r.note)+'</p>'+row('Archivar','archive('+i+')')).join(''),'profile()')
}
function promote(i){
 if(!admin())return
 const n=accounts()[i].n,t=shared('teachers')
 write('teachers',t.includes(n)?t.filter(x=>x!==n):t.concat(n));manage()
}
function archive(i){if(admin()){write('reports',shared('reports').filter((_,j)=>i!==j));manage()}}
const teacher=()=>admin()||shared('teachers').includes(alias)
function social(){
 if(alias==='visitante')return page('Comunidad','<p>Crea un alias para jugar con otros perfiles de este dispositivo.</p>'+btn('Acceder','login()','primary wide'),'home()',3)
 const friends=u.friends||[],peers=members().filter(n=>n!==alias)
 const ranking=members().map(n=>({n,p:read('p:'+n,empty())})).filter(({n,p})=>n===alias||friends.includes(n)||u.club&&u.club===p.club).sort((a,b)=>week(b.p)-week(a.p))
 page('Comunidad',`<p>En este dispositivo · Turnos con cuentas diferentes. Cambia de usuario para responder un desafío.</p>
 ${row('Club universitario · '+(u.club||'Unirme'),'club()','users')}
 <h3>Amigos y club · Esta semana</h3>
 ${ranking.map(({n,p},i)=>'<div class="spread"><b>'+ (i+1)+'. '+esc(n)+'</b><span>'+week(p)+' XP</span></div>').join('')}
 <h3>Duelo · 60 segundos</h3>${peers.length?peers.map((n,i)=>'<div class="spread">'+btn((friends.includes(n)?'✓ ':'+ ')+esc(n),'friend('+i+')','quiet')+btn('Retar','challenge('+i+')','soft')+'</div>').join(''):'Crea otro perfil para iniciar un duelo.'}
 ${shared('duels').map((d,i)=>d.players.includes(alias)?'<p>'+d.players.map(n=>esc(n)+' '+(d.scores[n]??'pendiente')).join(' vs ')+'</p>'+(Object.hasOwn(d.scores,alias)?'':row('Jugar','playDuel('+i+')')):'').join('')}
 <h3>Aula</h3>${teacher()?row('Crear clase y asignar cuestionario','assign()'):''}
 ${shared('tasks').map((d,i)=>d.owner===alias?'<p>'+esc(d.title)+' · '+d.players.map(n=>esc(n)+' '+(d.scores[n]??'pendiente')).join(', ')+'</p>':d.players.includes(alias)?row(d.title+' · '+(d.scores[alias]??'Resolver'),'playAssignment('+i+')'):'').join('')}`,'home()',3)
}
function club(){const c=prompt('Nombre del club o universidad',u.club);if(c!=null){u.club=c.trim().slice(0,60);save();social()}}
const peer=i=>members().filter(n=>n!==alias)[i]
function friend(i){const f=u.friends||[],n=peer(i);u.friends=f.includes(n)?f.filter(x=>x!==n):f.concat(n);save();social()}
function challenge(i){
 if(!access())return
 const ds=shared('duels')
 ds.push({players:[alias,peer(i)],scores:{},tasks:pick(bank,10).map(q=>qTask(q))})
 write('duels',ds);playDuel(ds.length-1)
}
function playDuel(i){
 const list=shared('duels'),d=list[i]
 if(d?.players.includes(alias)&&!Object.hasOwn(d.scores,alias))start('Duelo',d.tasks,{seconds:60,duel:i+1,recordKey:recordId('duels',list,i)})
}
function recordDuel(g){recordSharedScore('duels',g.duel,g,g.hits)}
function recordSharedScore(key,index,g,value){
 const records=shared(key),item=records[index-1]
 if(!item?.players.includes(alias)||item.key!==g.recordKey)return
 item.scores[alias]=value
 write(key,records)
}
function recordId(key,items,i){
 if(!items[i].key){
  items[i].key=hex(crypto.getRandomValues(new Uint8Array(16)))
  write(key,items)
 }
 return items[i].key
}
function assign(){
 if(!teacher())return
 popup('Nueva clase',`<input placeholder="Nombre de clase" id="course"><select id="subject">${modules.map(m=>'<option>'+m[0]+'</option>').join('')}</select><p>Selecciona estudiantes</p>${members().filter(n=>n!==alias).map(n=>'<label><input style="width:auto" type="checkbox" value="'+esc(n)+'"> '+esc(n)+'</label>').join('<br>')}${btn('Asignar 10 preguntas','createTask()','primary wide')}`)
}
function createTask(){
 const players=Array.from(modal.querySelectorAll(':checked')).filter(x=>x.tagName==='INPUT').map(x=>x.value)
 const i=$('#subject').selectedIndex,title=$('#course').value.trim()
 if(!teacher()||!players.length||!title)return
 write('tasks',[...shared('tasks'),{players,title:title+' · '+modules[i][0],owner:alias,scores:{},tasks:pick(moduleBank[i],10).map(q=>qTask(q))}]);social()
}
function playAssignment(i){const list=shared('tasks'),d=list[i];if(d?.players.includes(alias))start(d.title,d.tasks,{assignment:i+1,recordKey:recordId('tasks',list,i)})}
function submitTask(g){recordSharedScore('tasks',g.assignment,g,g.hits+'/'+g.tasks.length)}

function confirmRemoval(){
 if(alias==='visitante')return
 const name=alias
 popup('Eliminar cuenta local',`<p>Se borrarán tu perfil, progreso, clases creadas, duelos y reportes asociados en este dispositivo. Esta acción es irreversible. Las licencias permanentes y las claves del gestor de contraseñas se conservan.</p>
 <label>Escribe <strong>${esc(name)}</strong> para confirmar<input id="deleteAlias" autocomplete="off" autocapitalize="none"></label>
 <button id="deleteNow" class="primary wide" disabled>Eliminar definitivamente</button>`)
 const input=$('#deleteAlias'),button=$('#deleteNow')
 input.oninput=()=>button.disabled=input.value!==name
 button.onclick=()=>{
  if(input.value!==name||alias!==name)return
  const others=list=>list.filter(n=>n!==name)
  const tasks=shared('tasks').filter(t=>t.owner!==name)
  for(const t of tasks){t.players=others(t.players);delete t.scores[name]}
  write('tasks',tasks)
  write('duels',shared('duels').filter(d=>!d.players.includes(name)))
  write('reports',shared('reports').filter(r=>r.owner!==name))
  write('teachers',others(shared('teachers')))
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith('fra:p:')||key==='fra:p:'+name)continue
   const p=read(key.slice(4))
   if(p.friends?.includes(name)){p.friends=others(p.friends);write(key.slice(4),p)}
  }
  write('accounts',accounts().filter(a=>a.n!==name))
  if(read('rememberUser','')===name)localStorage.removeItem('fra:rememberUser')
  if(read('rememberSession',null)?.n===name)localStorage.removeItem('fra:rememberSession')
  localStorage.removeItem('fra:p:'+name)
  write('removed',{name,at:Date.now()})
  localStorage.removeItem('fra:removed')
  leaveDeletedAccount()
 }
}
function leaveDeletedAccount(){
 sessionStorage.removeItem('frAlias')
 sessionStorage.removeItem('frPro')
 navigator.credentials?.preventSilentAccess?.().catch(()=>{})
 location.reload()
}
window.addEventListener('storage',e=>{
 if(e.key==='fra:removed'&&e.newValue&&JSON.parse(e.newValue).name===alias)leaveDeletedAccount()
})
