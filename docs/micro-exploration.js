// IDs numéricos del atlas conservados como cadenas para poder guardar la ruta.
window.MICRO_TREE=Object.create(null)
function getMicroChildren(id){return (MICRO_TREE[id]?.childrenIds||[]).map(k=>MICRO_TREE[k])}
function getMicroParent(id){return MICRO_TREE[MICRO_TREE[id]?.parentId]||null}
;(()=>{
 function add(id,name,nameLatin,level,parentId,modelType,description,importance=''){
  MICRO_TREE[id]={id,name,nameLatin,level,parentId,childrenIds:[],modelType,description,importance}
  if(parentId!==null)MICRO_TREE[parentId].childrenIds.push(id)
 }
 add('body','Cuerpo','Corpus humanum',0,null,'existing-glb','Posición anatómica de referencia.')
 concepts.forEach((c,i)=>add(String(i),c.n,latin[i]||'',1,'body','none',c.d))
 for(const [id,name,nameLatin] of [['551','Corazón','Cor'],['129','Fémur','Femur']]){
  Object.assign(MICRO_TREE[id],{name,nameLatin,modelType:'existing-glb'})
 }
 add('myocardium','Miocardio','Myocardium',2,'551','procedural','Capa muscular de la pared cardíaca, formada por células estriadas ramificadas.','Los discos intercalares permiten transmitir fuerza y coordinar la activación eléctrica.')
 add('cardiomyocyte','Cardiomiocito','Cardiomyocytus',3,'myocardium','procedural','Célula contráctil con núcleo habitualmente central, miofibrillas y abundantes mitocondrias.','Los sarcómeros dispuestos en serie acortan las miofibrillas.')
 add('sarcomere','Sarcómero','Sarcomerum',4,'cardiomyocyte','procedural','Unidad contráctil delimitada por dos discos Z.','La superposición aumenta al contraerse. La banda A conserva su longitud.')
 add('actin','Actina','Actinum',5,'sarcomere','procedural','Subunidades globulares de actina forman dos hebras helicoidales en el filamento delgado.','La tropomiosina regula el acceso de la miosina a los sitios de unión.')
 add('myosin','Miosina','Myosinum',5,'sarcomere','procedural','La miosina II presenta dos cabezas motoras y una cola de cadenas enrolladas.','La unión e hidrólisis de ATP permiten ciclos de interacción con la actina.')
 add('osteon','Osteona','Osteon',2,'129','procedural','Unidad de hueso compacto con laminillas concéntricas alrededor del conducto central.','Los vasos del conducto central participan en la nutrición del tejido.')
 add('osteocyte','Osteocito','Osteocytus',3,'osteon','procedural','Célula ósea madura alojada en una laguna de la matriz mineralizada.','Sus prolongaciones recorren canalículos y participan en la detección de cargas.')
})()

window.currentMicroPath=['body']
window.currentMicroNodeId='body'
let microEpoch=0,microMesh=null
function microButton(id){
 return getMicroChildren(id).length?btn('Explorar por dentro →','exploreInside('+id+')','primary'):''
}
function microTrail(id){
 const path=[]
 for(let n=MICRO_TREE[id];n;n=getMicroParent(n.id))path.unshift(n.id)
 currentMicroPath=path
 currentMicroNodeId=String(id)
 $('#microTrail').innerHTML=path.map((key,j)=>j===path.length-1?'<strong>'+esc(MICRO_TREE[key].name)+'</strong>':btn(esc(MICRO_TREE[key].name),'visitMicro('+JSON.stringify(key)+')','quiet')).join(' › ')
}
function resetMicro(){
 microEpoch++
 $('#viewer')?.classList.remove('inside')
 $('#body3')?.classList.remove('changing')
 if($('#microTrail'))microTrail('body')
}
function exploreInside(id){
 if(!premium())return plans()
 const child=getMicroChildren(id)[0]
 if(!child)return toast('Vista microscópica de '+nameOf(id)+' próximamente')
 microMesh=sidePart||selectedMesh
 visitMicro(child.id)
}
async function visitMicro(id){
 const n=MICRO_TREE[id],host=$('#body3')
 if(!premium()||!n||n.modelType==='none'||!host)return
 const token=++microEpoch
 host.classList.add('changing')
 await new Promise(resolve=>setTimeout(resolve,300))
 if(token!==microEpoch||!host.isConnected)return
 if(id==='body')return restoreView()
 if(n.level===1)return isolate(Number(id),microMesh)
 $('#viewer').classList.add('inside')
 microTrail(id)
 $('#fullNote').replaceChildren()
 $('#note').replaceChildren()
 $('#picked').innerHTML='<div id="microControls"></div><div class="frag">'+getMicroChildren(id).map(c=>btn(c.name,'visitMicro('+JSON.stringify(c.id)+')','primary')).join('')+'</div><article id="microInfo"><strong>'+n.name+'</strong> · <i>'+n.nameLatin+'</i><p>'+n.description+'</p><p>'+n.importance+'</p><small>Modelo didáctico · Escala normalizada por nivel</small></article>'+btn('Hacer quiz de esta estructura','microQuiz(currentMicroNodeId)','soft')
 window.MicroExplorer(n)
 host.classList.remove('changing')
 $('#viewer').scrollIntoView({block:'nearest'})
}
registerMicroLessons()
