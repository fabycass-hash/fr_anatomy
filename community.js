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
 popup('Elige tu plan',`<h3>Gratis</h3><p>5 lecciones del recorrido y 3 sesiones por categoría al día en Test, Estudiar, Evaluación cronometrada y Práctica. Esqueleto y musculatura sin rótulos, TC coronal sin nombres. Los cupos se renuevan a medianoche.</p><h3>Premium</h3><p>Lecciones ilimitadas, todos los sistemas y despieces disponibles, TC y simulacro sin anuncios.</p><b>$4.990 CLP al mes · $29.900 CLP al año</b><p>Licencia institucional por alumno. Compras aún no habilitadas.</p>${btn('Ingresar','login()','primary wide')}`)
}
function toggleSetting(k){u[k]=!u[k];save();profile()}
function profile(){
 const mastered=Object.keys(u.master).filter(i=>u.master[i]>=2),bones=mastered.filter(i=>concepts[i].s==='esq')
 page('Mi perfil',`<div class="spread"><h2>${esc(alias)}</h2><span class="tag">${premium()?'Premium':'Gratis'}</span></div>
 <p>${icon('user')} ${rank()} · ${u.xp} XP</p>
 <div class="stats">${stat(Math.round(100*u.correct/(u.total||1))+'%','Precisión')+stat(mastered.length,'Dominadas')+stat(Math.round(u.seconds/60),'Minutos')}</div>
 <h3>Logros</h3><p>${streak()>=7?'✓ ':''}${streak()}/7 días seguidos · ${bones.length>=100?'✓ ':''}${bones.length}/100 huesos</p>
 <details><summary>Mi colección · ${u.layers.length} sistemas estudiados</summary><p>${systems.filter(s=>u.layers.includes(s.k)).map(s=>s.n).join(' · ')}</p>${mastered.map(i=>esc(nameOf(i))).join(', ')||'Acierta dos veces para dominar una estructura.'}</details>
 <h3>Actividad reciente</h3>${u.history.slice(0,5).map(h=>'<p>'+esc(h.title)+' · '+h.hits+'/'+h.total+' · +'+h.xp+' XP</p>').join('')||'Empieza tu primera lección.'}
 ${quotaList27()}<h3>Preferencias</h3>${languagePicker27()}<div class="list">${[['night','Modo oscuro'],['contrast','Modo daltónico'],['big','Texto grande']].map(([k,n])=>row((u[k]?'✓ ':'')+n,"toggleSetting('"+k+"')")).join('')}
 ${row('Cambiar plan de estudio','onboarding()')+row('Cuenta y acceso','login()')+row('Planes','plans()')+row('Descargar para uso sin conexión','downloadLayers(systems.map(s=>s.k))','download')}
 ${cloud.url?row(connection?"Desvincular":"Sincronizar progreso","connectCloud()"):""}</div>
 <h3>Privacidad y fuentes</h3><p>Tu alias, verificador de clave, preferencias, informes y progreso quedan en este navegador. Cada perfil consulta su propio progreso. Quien controle el dispositivo puede consultar o modificar estos datos. Evita información personal. Borrar los datos del sitio elimina los registros. El alojamiento recibe las solicitudes de archivos. No hay rastreo publicitario.</p>
 <p><a href="privacy.html">Política de privacidad y eliminación</a> · <a href="terms.html">Términos de uso</a></p>
 ${alias==='visitante'?'':btn('Eliminar cuenta local','confirmRemoval()','soft wide')}
 <small>Fabian R. Castro · BodyParts3D © DBCLS y niuxito/human-body · <a href="CREDITS.txt">Fuentes y licencias</a>. Material de estudio sujeto a revisión, sin validez diagnóstica.</small>`,'home()',4)
}
const shared=k=>read(k,[])
function report(){
 const note=prompt('Describe el problema sin incluir datos personales.')
 if(note){write('reports',[...shared('reports'),{owner:alias,key:keyOf(game.task),note:note.slice(0,400),answer:game.key}]);toast('Guardado para revisión local.')}
}
function confirmRemoval(){
 if(alias==='visitante')return
 const name=alias
 popup('Eliminar cuenta local',`<p>Se borrarán tu perfil, progreso, datos antiguos y reportes asociados en este dispositivo. Esta acción es irreversible. Las licencias permanentes y las claves del gestor de contraseñas se conservan.</p>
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
