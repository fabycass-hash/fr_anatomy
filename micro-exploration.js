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
 add('dna','ADN nuclear','Acidum deoxyribonucleicum',5,'cardiomyocyte','procedural','Fragmento de ADN de doble hélice de tipo B. La secuencia experimental es una referencia estructural.','Las dos cadenas son antiparalelas y sus bases se aparean por complementariedad.')
 add('osteon','Osteona','Osteon',2,'129','procedural','Unidad de hueso compacto con laminillas concéntricas alrededor del conducto central.','Los vasos del conducto central participan en la nutrición del tejido.')
 add('osteocyte','Osteocito','Osteocytus',3,'osteon','procedural','Célula ósea madura alojada en una laguna de la matriz mineralizada.','Sus prolongaciones recorren canalículos y participan en la detección de cargas.')
 add('matrix','Matriz ósea','Matrix ossea',4,'osteocyte','procedural','El osteocito mantiene la matriz extracelular que lo rodea.','El colágeno tipo I aporta resistencia a la tracción y los cristales de apatita contribuyen a la rigidez.')
 add('fiber','Fibra muscular','Myofibra',3,'267','procedural','La fibra esquelética es una célula alargada con múltiples núcleos periféricos.','Toca los cilindros estriados que ocupan el interior de la fibra.')
 add('fibril','Miofibrilla','Myofibrilla',4,'fiber','procedural','Cada miofibrilla contiene sarcómeros repetidos en serie.','Las líneas Z delimitan cada unidad de contracción.')
 MICRO_TREE.fibril.childrenIds.push('sarcomere')
 add('alveolus','Alvéolo','Alveolus pulmonis',2,'16','procedural','Los alvéolos desembocan en conductos y sacos alveolares. Sus tabiques contienen redes capilares.','Toca la pared en contacto con un capilar.')
 add('barrier','Membrana alvéolo-capilar','Membrana respiratoria',3,'alveolus','procedural','La región delgada incluye el neumocito tipo I, láminas basales estrechamente asociadas y endotelio.','La mínima distancia entre aire y sangre favorece la difusión.')
 add('gas','Intercambio gaseoso','Diffusio',5,'barrier','procedural','El oxígeno pasa del aire alveolar a la sangre y el dióxido de carbono recorre el camino inverso.','Las moléculas celestes representan O₂ y las doradas CO₂. El flujo neto depende de las presiones parciales.')
 add('neuron','Neurona','Neuron',3,'61','procedural','Modelo de neurona multipolar. Las dendritas reciben señales y el axón conduce impulsos.','Toca la prolongación que se extiende desde el soma.')
 add('axon','Axón','Axon',4,'neuron','procedural','La mielina rodea segmentos del axón separados por nodos de Ranvier.','El impulso alcanza los botones terminales donde se libera el neurotransmisor.')
 add('synapse','Sinapsis química','Synapsis',4,'axon','procedural','Un botón presináptico y una membrana postsináptica se enfrentan a través de una hendidura.','Toca una vesícula o las partículas doradas de la hendidura.')
 add('vesicle','Vesícula sináptica','Vesicula synaptica',4,'synapse','procedural','Las vesículas almacenan neurotransmisor. El calcio desencadena su fusión con la membrana presináptica.','Toca el contenido para ver la señal química.')
 add('transmitter','Neurotransmisor','Neurotransmissor',5,'synapse','procedural','El neurotransmisor difunde a través de la hendidura y se une a receptores.','Los receptores postsinápticos convierten esa unión en una respuesta celular.')
 MICRO_TREE.vesicle.childrenIds.push('transmitter')
 add('nephron','Nefrona','Nephron',2,'249','procedural','El corpúsculo renal continúa con el túbulo proximal, el asa de la nefrona y el túbulo distal.','Toca el ovillo capilar en el extremo del túbulo.')
 add('glomerulus','Glomérulo','Glomerulus',2,'nephron','procedural','Entre las arteriolas aferente y eferente se dispone una red de capilares.','Los podocitos recubren la superficie externa de los capilares.')
 add('podocyte','Podocito','Podocytus',3,'glomerulus','procedural','Sus pedicelos se interdigitan y dejan hendiduras cubiertas por diafragmas.','Los pedicelos descansan sobre la membrana basal glomerular.')
 add('filter','Filtración glomerular','Filtratio glomerularis',4,'podocyte','procedural','El plasma atraviesa endotelio fenestrado, membrana basal y diafragmas de hendidura.','Las partículas pequeñas representan agua y solutos. Las células sanguíneas y la mayoría de las proteínas permanecen en la circulación.')
 add('lumen','Luz del yeyuno','Lumen jejuni',2,'248','procedural','Vista desde el interior del yeyuno. Los pliegues de la mucosa se proyectan hacia la luz.','Toca la pared para observar las vellosidades que amplían la superficie de absorción.')
 add('villus','Vellosidad intestinal','Villus intestinalis',2,'lumen','procedural','Las vellosidades son proyecciones de la mucosa del intestino delgado hacia la luz.','El epitelio que las recubre contiene enterocitos con borde en cepillo.')
 add('brush','Microvellosidad','Microvillus',4,'villus','procedural','Cada microvellosidad contiene un haz de actina y prolonga la membrana apical.','Toca el borde en cepillo para retroceder a la escala de la célula completa.')
 add('enterocyte','Enterocito','Enterocytus',3,'brush','procedural','Célula cilíndrica de absorción con núcleo basal y microvellosidades apicales.','El polo apical mira hacia la luz y el basal hacia la lámina propia.')
 add('epidermis','Epidermis','Epidermis',2,'455','procedural','Epitelio estratificado plano queratinizado y avascular.','Desde el estrato basal los queratinocitos maduran hacia el estrato córneo.')
 add('keratin','Queratinocito','Keratinocytus',3,'epidermis','procedural','Los filamentos de queratina forman una red asociada a desmosomas.','Toca la prolongación pigmentada para ver el melanocito vecino.')
 add('melanocyte','Melanocito','Melanocytus',3,'keratin','procedural','El melanocito basal extiende prolongaciones entre queratinocitos.','Transfiere melanosomas a los queratinocitos, donde el pigmento ayuda a proteger el ADN.')
 for(const [i,c] of concepts.entries()){
  const alias=c.s==='mus'&&/^(músculo |diafragma|\w+ músculo )/i.test(c.n)?267:
   c.s==='esq'&&/^(húmero|tibia|radio|ulna|fíbula|fémur|clavícula)$/i.test(c.n)?129:
   [651,652,653,654,655].includes(i)?551:i===614?455:
   [3,4,6,17].includes(i)||(/^Lung/.test(c.s)&&/^Segmento/.test(c.n))?16:
   [103,197,724,726,728,729,730,731,732].includes(i)?248:i===679?249:
   c.s==='ner'&&/^(circunvolución|núcleo |hipocampo|tálamo)/i.test(c.n)?61:null
  if(alias&&alias!==i)MICRO_TREE[i].childrenIds=MICRO_TREE[alias].childrenIds.slice()
  if(MICRO_TREE[i].childrenIds.length)MICRO_TREE[i].modelType='existing-glb'
 }
})()

window.currentMicroPath=['body']
window.currentMicroNodeId='body'
let microEpoch=0,microMesh=null
function microButton(id){
 return getMicroChildren(id).length?btn('Exploración interna','exploreInside('+id+')','primary'):''
}
function microTrail(id){
 const key=String(id),prior=currentMicroPath.indexOf(key)
 const path=MICRO_TREE[key].level<=1?(key==='body'?['body']:['body',key]):
  prior>=0?currentMicroPath.slice(0,prior+1):[...currentMicroPath,key]
 currentMicroPath=path
 currentMicroNodeId=String(id)
 updateUndo()
 $('#microTrail').innerHTML=path.map((key,j)=>j===path.length-1?'<strong>'+esc(MICRO_TREE[key].name)+'</strong>':btn(esc(MICRO_TREE[key].name),'visitMicro('+JSON.stringify(key)+')','quiet')).join(' › ')
}
function resetMicro(){
 microEpoch++
 $('#viewer')?.classList.remove('inside','specimen')
 $('#body3')?.classList.remove('changing')
 if($('#microTrail'))microTrail('body')
}
function exploreInside(id,point){
 if(!premium())return plans()
 const child=getMicroChildren(id)[0]
 if(!child)return toast('Vista microscópica de '+nameOf(id)+' próximamente')
 if(currentMicroNodeId!==String(id))microTrail(id)
 microMesh=sidePart||selectedMesh
 visitMicro(child.id,point)
}
async function visitMicro(id,point,replay=false){
 const n=MICRO_TREE[id],host=$('#body3')
 if(!premium()||!n||n.modelType==='none'||!host)return
 if(!replay)snapshotView()
 const token=++microEpoch
 host.style.transformOrigin=point||'center'
 $('#systemDock').hidden=true
 host.classList.add('changing')
 const still=await window.approachSurface(point)
 if(token!==microEpoch||!host.isConnected)return
 if(id==='body')return restoreView()
 if(n.level===1)return isolate(Number(id),microMesh)
 $('#viewer').classList.remove('specimen')
 $('#viewer').classList.add('inside')
 host.style.transformOrigin=''
 if(!replay)pushUndo(lastView)
 microTrail(id)
 lastView={...captureView(),path:currentMicroPath.slice()}
 $('#fullNote').replaceChildren()
 $('#note').replaceChildren()
 $('#picked').innerHTML='<div id="microControls"></div><div class="frag">'+getMicroChildren(id).map(c=>btn(c.name,'visitMicro('+JSON.stringify(c.id)+')','primary')).join('')+'</div><article id="microInfo"><strong>'+n.name+'</strong> · <i>'+n.nameLatin+'</i><p>'+n.description+'</p><p>'+n.importance+'</p><small>Modelo didáctico · Escala normalizada por nivel</small></article>'+(microLessons[id]?btn('Hacer quiz de esta estructura','microQuiz(currentMicroNodeId)','soft'):'')
 window.MicroExplorer(n)
 microHint(n)
 host.classList.remove('changing')
 if(still&&still.animate){
  still.className='microDissolve'
  host.append(still)
  const fade=still.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in-out'})
  fade.onfinish=fade.oncancel=()=>still.remove()
 }
 $('#viewer').scrollIntoView({block:'nearest'})
}
registerMicroLessons()
registerReasoning()
const journeys=[[551,'Corazón'],[129,'Hueso'],[267,'Músculo'],[16,'Pulmón'],[61,'Neurona'],[249,'Nefrona'],[248,'Intestino'],[455,'Piel']]
async function beginJourney(id){
 if(!premium())return plans()
 if(id===455&&u.female)id=614
 isolate(id)
}
function microHint(n){
 const host=$('#body3')
 host.querySelector('.nextScale')?.remove()
 if(!n.childrenIds.length)return
 const label=document.createElement('div')
 label.className='nextScale'
 label.textContent='Toca para explorar · '+getMicroChildren(n.id).map(c=>c.name).join(' / ')
 host.append(label)
}
