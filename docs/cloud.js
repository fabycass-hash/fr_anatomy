const cloud={url:'',anonKey:''}
async function downloadLayers(keys,volume=false){
 const all=systems.every(s=>keys.includes(s.k))
 if(!premium()&&(all||volume))return plans()
 if(all){keys=unique([...filesFor(keys),...organFiles,'gyn','fem','Regions']);volume=true}
 else keys=unique([...filesFor(keys),...keys])
 if(keys.includes('fem'))keys.push('SkinPreview','Mammary','Orbit','LongHair','FemaleUrinary','ChestF')

 if(keys.includes('ner'))keys=unique([...keys,'Levels23','Section23','PlexusMap23'])
 if(all||keys.includes('vision'))keys=unique([...keys,'Retina23'])
 if(all)keys=unique([...keys,...filesFor(systems.map(x=>x.k),true)])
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
 const host=new URL(cloud.url)
 if(host.protocol!=='https:'||host.username||host.password||host.origin!==cloud.url||!path.startsWith('/'))throw Error('Configuración de conexión inválida')
 const r=await fetch(host.origin+path,{method,redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers:{apikey:cloud.anonKey,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify(data)})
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
   if(!auth.access_token||!auth.user?.id)throw Error()
   const rows=await remote('/rest/v1/progress?select=state&id=eq.'+encodeURIComponent(auth.user.id),'GET',undefined,auth.access_token)
   if(alias!==local||!modal.open)return
   if(rows.length){
    if(!confirm('Reemplazar el progreso local por la copia remota. ¿Continuar?'))return
    const data=rows[0].state
    if(!data||typeof data!=='object'||Array.isArray(data)||JSON.stringify(data).length>2000000)throw Error()
    const next=empty()
    for(const k of Object.keys(next)){
     if(k==='roles'||!(k in data))continue
     const v=data[k]
     if(v==null||typeof v!==typeof next[k]||Array.isArray(v)!==Array.isArray(next[k]))throw Error()
     next[k]=v
    }
    u={...u,...next,roles:u.roles};save()
   }
   connection={local,id:auth.user.id,token:auth.access_token};syncProgress();profile()
  }catch{alert('No se pudo vincular la cuenta.')}
 }
}
async function syncProgress(){
 if(!connection||connection.local!==alias)return
 try{await remote('/rest/v1/progress','POST',{id:connection.id,state:{...u,roles:undefined,club:undefined,friends:undefined}},connection.token)}
 catch{connection=null;toast('Progreso guardado solo en el dispositivo. Vuelve a vincular tu cuenta.')}
}
