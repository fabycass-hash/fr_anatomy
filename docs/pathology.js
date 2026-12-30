// Coordenadas porcentuales sobre la copia local, sin datos del PDF.
const pathologyCases=bank.filter(q=>q[0]==='Anatomía patológica')
const areas=uniquePath()
function uniquePath(){return [...new Set(pathologyCases.map(q=>q[1]))]}
const netterStations=[
 [20,0,'Micrografía',[24,29,34,15],'¿Qué hallazgo destaca en el citoplasma señalado?','Vacuolas claras','Gránulos de hemosiderina','Inclusiones basófilas densas','Pigmento carbonáceo','Los espacios claros contrastan con el citoplasma rosado. Para clasificar el contenido se necesita contexto adicional.'],
 [22,0,'Macroscopia',[25,34,33,16],'¿Qué proceso vascular explica la zona pálida en cuña señalada en el corte de un órgano sólido?','Infarto isquémico','Congestión venosa difusa','Hematoma subcapsular','Hiperemia reactiva generalizada','La forma de cuña sigue el territorio de una rama arterial obstruida.'],
 [28,0,'Micrografía',[70,7,22,23],'¿Qué estructuras de tamaño variable contienen material rosado homogéneo?','Folículos tiroideos','Acinos pancreáticos','Glomérulos renales','Cordones suprarrenales','El coloide llena la luz de folículos revestidos por epitelio simple.'],
 [53,1,'Ilustración',[25,44,34,21],'En el corte ventricular de un paciente hipertenso, ¿qué relación se aprecia entre pared y luz izquierda?','Pared gruesa y cavidad reducida','Pared fina y cavidad ensanchada','Rotura libre de pared lateral','Comunicación septal amplia','El aumento relativo del grosor parietal sugiere remodelado concéntrico.'],
 [61,1,'Ilustración',[66,15,25,12],'¿Qué alteración del lumen aórtico se observa en la sección?','Separación por un colgajo de pared','Obliteración por trombo sólido','Estenosis concéntrica uniforme','Oclusión por placa calcificada','Un colgajo separa la luz original de un conducto dentro de la pared.'],
 [76,1,'Radiografía',[9,11,32,28],'¿Qué cambio de la silueta cardiaca apoya una miocardiopatía dilatada en esta proyección frontal?','Ensanchamiento transversal','Reducción marcada del diámetro','Desplazamiento completo a la derecha','Calcificación pericárdica circular','La amplitud de la silueta orienta a cardiomegalia. La radiografía aislada no determina la etiología.'],
 [91,2,'Radiografía',[13,10,36,29],'¿Qué combinación sugiere hiperinsuflación en esta radiografía frontal?','Campos hiperclaros y diafragmas bajos','Opacidades hiliares y derrames bilaterales','Pérdida de volumen y elevación diafragmática','Consolidación lobar con broncograma aéreo','El atrapamiento de aire ensancha los espacios aéreos y aplana el diafragma.'],
 [112,2,'Radiografía',[15,60,32,19],'En el contexto de dolor en el territorio C8–T1, ¿dónde se proyecta la lesión pulmonar?','Vértice','Seno costofrénico','Base retrocardiaca','Región infracisural basal','El surco superior se relaciona con las raíces inferiores del plexo braquial.'],
 [90,2,'Ilustración',[7,10,62,43],'En un paciente con secreciones retenidas, ¿qué cambio estructural de las vías aéreas muestra el dibujo?','Bronquios dilatados de forma irregular','Agenesia de ambos bronquios principales','Compresión focal extrínseca traqueal','Obliteración completa del hilio','La dilatación bronquial favorece la acumulación de secreciones.'],
 [117,3,'Radiografía',[52,10,21,25],'¿Qué patrón adopta la columna de contraste esofágico en su extremo inferior?','Estrechamiento progresivo en pico','Defecto polipoide redondeado','Interrupción abrupta con hombros','Extravasación mediastínica','El afilamiento distal liso con dilatación proximal orienta a acalasia.'],
 [130,3,'Ilustración',[9,20,56,14],'¿Qué alteración del contorno del colon muestra el dibujo?','Evaginaciones saculares múltiples','Masa anular única','Pérdida uniforme de haustras','Invaginación ileocólica','Los sacos que sobresalen del contorno corresponden a divertículos.'],
 [187,3,'Ilustración',[32,33,44,21],'¿Qué tipo de lesión sugieren las áreas rojo oscuras del páncreas en un cuadro agudo?','Hemorragia parenquimatosa','Fibrosis blanquecina uniforme','Calcificación ductal aislada','Sustitución adiposa homogénea','Las áreas rojo oscuro representan extravasación de sangre en el tejido lesionado.'],
 [229,4,'Ilustración',[36,60,18,16],'¿Qué aspecto del contorno renal apoya una lesión cicatricial crónica?','Retracciones focales irregulares','Expansión uniforme lisa','Quistes periféricos innumerables','Abombamiento por masa polar única','La cicatrización parcheada retrae la corteza sobre cálices deformados.'],
 [234,4,'Radiografía',[51,10,31,21],'¿Qué hallazgo explican las opacidades redondeadas señaladas a ambos lados de la columna?','Cálculos renales bilaterales','Quistes corticales simples','Masas grasas perirrenales','Hematomas subcapsulares recientes','Las opacidades minerales se proyectan sobre ambos riñones en este ejemplo de litiasis.'],
 [236,4,'Ilustración',[20,12,31,32],'¿Qué patrón de sustitución del parénquima renal predomina?','Cavidades redondeadas de tamaños variables','Cicatriz lineal polar única','Dilatación central única de la pelvis','Infarto cortical triangular','La multiplicidad de quistes de diferentes diámetros es característica de la poliquistosis.']
]
function pathology(){
 page('Anatomía patológica',`<p>Buja y Krueger · Netter. Anatomía patológica</p>
 <h3>Casos y fundamentos</h3><p>65 preguntas originales. Revisa la explicación y la página de lectura sugerida después de responder. Puedes practicar sin el libro.</p>
 <div class="list">${row('Evaluación integrada · 10, 30 o 65','pathCases(-1)','book-open')}
 ${areas.map((a,i)=>row(a+' · 13 casos','pathCases('+i+')')).join('')}</div>
 <h3>Yincana con tu PDF</h3><p>15 estaciones de repaso guiado. Selecciona la copia de 541 páginas de anatomia-patologica-netter.pdf. La verificación y los recortes se realizan en este dispositivo. El archivo se descarta al salir.</p>
 <label>Libro de referencia<input id="netFile" type="file" accept="application/pdf" onchange="loadNetter(this.files[0])"></label>
 <p id="netStatus" role="status"></p><div id="netView"></div>`,'anatomy()')
}
function pathCases(i){
 choose(areas[i]||'Anatomía patológica',pathologyCases.filter(q=>i<0||q[1]===areas[i]),false,[],true)
}
async function loadNetter(file){
 if(!file)return
 closeReader()
 const b=book={},status=$('#netStatus')
 $('#netView').replaceChildren()
 status.textContent='Comprobando la edición…'
 try{
  if(file.size!==30174636)throw Error()
  const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
  if(book!==b)return
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!=='276c023f2de7bcb347dbedeb0061388579393738ee27d364ea78a7f45ef911a1')throw Error()
  b.job=loadBook(file)
  b.doc=await b.job.promise
  if(book===b)netMenu()
 }catch(e){
  if(book===b){closeReader();status.textContent='No se pudo verificar esta copia. Usa el PDF original sin modificar en un navegador actualizado. Para otras ediciones utiliza Mis láminas.'}
 }
}
function netMenu(){
 $('#netStatus').textContent='Libro verificado · Repaso sin consumo de sesiones'
 $('#netView').innerHTML='<div class="list">'+row('Todas las estaciones · 15','netStart(-1)')+row('Rápida · 10','netStart(-2)')+areas.map((a,i)=>row(a+' · 3','netStart('+i+')')).join('')+
 unique(netterStations.map(r=>r[2])).map(t=>row(t+' · '+netterStations.filter(r=>r[2]===t).length,'netStart("'+t+'")')).join('')+'</div>'
}
function netStart(filter){
 if(!quota27('test',true))return
 book.queue=shuffle(netterStations.filter(r=>typeof filter==='string'?r[2]===filter:filter<0||r[1]===filter)).slice(0,filter===-2?10:15)
 book.total=book.queue.length
 book.points=0
 netNext()
}
async function netNext(){
 const b=book,view=$('#netView'),station=b.queue.pop()
 if(!station){
  view.innerHTML='<h3>'+result27('Anatomía patológica',b.points,b.total)+' · '+b.points+' de '+b.total+' aciertos</h3>'+btn('Volver al repaso','netMenu()','primary')
  return
 }
 const [n,area,kind,[x,y,w,h],stem,key,d1,d2,d3,why]=station
 view.innerHTML='<p>Preparando imagen…</p>'
 try{
  const p=await b.doc.getPage(n)
  const viewport=p.getViewport({scale:1700/p.getViewport({scale:1}).height})
  const canvas=document.createElement('canvas')
  canvas.width=viewport.width;canvas.height=viewport.height
  await p.render({canvasContext:canvas.getContext('2d'),viewport}).promise
  p.cleanup()
  if(book!==b)return
  const crop=document.createElement('canvas')
  crop.width=w*canvas.width/100;crop.height=h*canvas.height/100
  crop.getContext('2d').drawImage(canvas,-x*canvas.width/100,-y*canvas.height/100)
  view.innerHTML=`<div class="overline">${kind} · ${b.total-b.queue.length} / ${b.total}</div><h3>${esc(stem)}</h3><div class="plateframe"></div><div class="list"></div><div role="status"></div>`
  view.querySelector('.plateframe').append(crop)
  const list=view.querySelector('.list')
  for(const option of shuffle([key,d1,d2,d3])){
   const button=document.createElement('button')
   button.textContent=option;button.className='option'
   list.append(button)
   button.onclick=()=>{
    for(const el of list.children)el.disabled=true
    if(option===key)b.points++
    view.querySelector('[role]').innerHTML=`<h3>${option===key?'Correcto':'Respuesta correcta · '+esc(key)}</h3><p>${esc(why)}</p><details><summary>Consultar página ${n} del PDF</summary></details>${btn(b.queue.length?'Siguiente estación':'Ver resultado','netNext()','primary wide')}`
    view.querySelector('details').append(canvas)
   }
  }
  view.scrollIntoView({block:'start'})
 }catch(e){if(book===b)view.innerHTML='No se pudo mostrar la página. '+btn('Volver al repaso','netMenu()')}
}
