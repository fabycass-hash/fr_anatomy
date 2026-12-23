const cloud={url:'',anonKey:''}
async function downloadLayers(keys,volume=false){
 const all=systems.every(s=>keys.includes(s.k))
 if(!premium()&&(all||volume))return plans()
 if(all){keys=unique([...filesFor(keys),...organFiles,'gyn','fem','Regions']);volume=true}
 else keys=unique([...filesFor(keys),...keys])
 if(keys.includes('fem'))keys.push('SkinPreview','Mammary','Orbit','LongHair','FemaleUrinary','ChestF')

 if(keys.includes('esq'))keys=unique([...keys,'Osteology'])
 if(keys.includes('mus'))keys=unique([...keys,'Myology'])
 if(keys.some(k=>['dig','res','uri','rep','end'].includes(k)))keys=unique([...keys,'OrganRefs'])
 if(bundled)return toast('Todos los recursos están incluidos en el APK.')
 if(!navigator.serviceWorker||!window.caches)return toast('Necesitas HTTPS y compatibilidad con descargas.')
 toast('Descargando recursos…')
 try{
  const reg=await navigator.serviceWorker.ready
  const res=await new Promise((resolve,reject)=>{
   const channel=new MessageChannel()
   channel.port1.onmessage=e=>resolve(e.data)
   reg.active.postMessage({keys,volume},[channel.port2])
  })
  toast(res?'Guardado en este dispositivo.':'No se completó la descarga. Reintenta con conexión.')
 }catch{toast('Comprueba el espacio disponible.')}
}
function downloadModule(m){downloadLayers(unique([modules[m][2],...labs.filter(l=>l[0]===m).map(l=>concepts[l[2][0]].s),...modules[m][4].flat().map(i=>concepts[i].s)]))}
async function remote(path,method='GET',data,token=cloud.anonKey){
 const r=await fetch(cloud.url+path,{method,headers:{apikey:cloud.anonKey,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify(data)})
 if(!r.ok)throw Error('Error de acceso')
 return r.status===201||r.status===204?null:r.json()
}
let connection
async function connectCloud(){
 if(!cloud.url)return
 if(connection){connection=null;return toast('Sincronización desactivada')}
 if(!confirm('Enviar progreso y preferencias a tu cuenta de Supabase durante esta sesión. Se requiere una cuenta externa ya creada. ¿Continuar?'))return
 popup('Sincronizar','<form id="cloudform"><input type="email" placeholder="Correo de Supabase" required><input type="password" placeholder="Clave de Supabase" required><button class="primary">Vincular</button></form>')
 $('#cloudform').onsubmit=async e=>{
  e.preventDefault()
  const [email,password]=e.target.elements,local=alias
  try{
   const auth=await remote('/auth/v1/token?grant_type=password','POST',{email:email.value,password:password.value})
   const rows=await remote('/rest/v1/progress?select=state','GET',undefined,auth.access_token)
   if(alias!==local||!modal.open)return
   if(rows.length){
    if(!confirm('Reemplazar el progreso local por la copia remota. ¿Continuar?'))return
    u={...empty(),...rows[0].state};save()
   }
   connection={id:auth.user.id,token:auth.access_token};syncProgress();profile()
  }catch{alert('No se pudo vincular la cuenta.')}
 }
}
async function syncProgress(){
 if(!connection)return
 try{await remote('/rest/v1/progress','POST',{id:connection.id,state:u},connection.token)}
 catch{connection=null;toast('Progreso guardado solo en el dispositivo. Vuelve a vincular tu cuenta.')}
}
