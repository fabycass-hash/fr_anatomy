// Regional views retain source size and orientation. IDs refer to atlas concepts.
const skullIds=[170,345,324,491,457,111,288,338,206,313,251,550,554,286]
const sourceZones=[
 ['Cráneo y mandíbula',skullIds],['Unión craneocervical y hioides',[324,44,45,195]],
 ['Cráneo · base y cavidad nasal',skullIds.filter(i=>![345,286].includes(i))],
 ['Atlas y axis',[44,45]],['Cintura escapular',[66,406,194]],['Codo y antebrazo',[194,531,387]],
 ['Pelvis ósea y fémur',[188,400,129]],['Pierna y tobillo',[515,130,490,56,83]],
 ['Tórax · sexta costilla y esternón',[453,46,287]]]
for(const [name,ids] of sourceZones)zoneSets.push({name,ids,s:'esq',files:['Osteology']})
const boneRows={}
const titleFix={
 'Foramen magnum':'Foramen magno','Foramen ovale':'Foramen oval','Foramen spinosum':'Foramen espinoso',
 'Mental foramen':'Foramen mentoniano','Oblique line of mandible':'Línea oblicua de la mandíbula',
 'Body of mandible':'Cuerpo de la mandíbula','Facet for dens':'Cara articular para el diente',
 'Supra-orbital notch':'Incisura supraorbitaria','Frontal part of orbital margin':'Margen supraorbitario',
 'Lateral pterygoid plate':'Lámina lateral del proceso pterigoideo',
 'Medial pterygoid plate':'Lámina medial del proceso pterigoideo',
 'Greater wing':'Ala mayor del esfenoides','Lesser wing':'Ala menor del esfenoides',
 'Radial groove':'Surco del nervio radial','External occipital crest':'Cresta occipital externa',
 'Occipital condyle':'Cóndilo occipital','Condylar canal':'Canal condíleo','Pharyngeal tubercle':'Tubérculo faríngeo'}
for(const [id,entries] of Object.entries({...osteology,...organrefs})){
 const rows=Object.entries(entries).filter(([k])=>!['Atlas (C1)','Axis (C2)'].includes(k)).map(([key,r])=>({...r,name:titleFix[key]||r.name.replace(/[()]/g,''),key}))
 boneRows[id]=rows
}
// Interface hints in millimetres. The viewer finds nearby vertices on the two source bones.
function seam(id,other,name,xyz,dir,mid=false){
 const points={}
 for(const sd of parts.filter(p=>p.c===id).map(p=>p.sd||'')){
  const sign=sd==='I'?-1:1
  points[sd]=[xyz.map((v,i)=>v*(i?1:sign)/1000),dir.map((v,i)=>v*(i?1:sign))]
 }
 boneRows[id].push({name,points,other,mid,info:'Referencia de contacto entre huesos. El marcador indica una zona de la sutura.'})
}
seam(345,170,'Sutura coronal',[-40,1680,25],[-1,1,1])
seam(345,324,'Sutura lambdoidea',[-34,1640,-86],[-1,1,-1])
seam(345,345,'Sutura sagital',[0,1705,-38],[0,1,0],true)
seam(345,457,'Sutura esfenoparietal del pterion',[-55,1617,34],[-1,0,0])
seam(345,491,'Sutura escamosa',[-69,1616,-13],[-1,0,0])
seam(457,170,'Sutura esfenofrontal',[-51,1616,39],[-1,0,1])
seam(313,170,'Sutura frontonasal',[-3,1603,83],[0,0,1])
seam(338,338,'Sutura palatina media',[0,1549,54],[0,-1,0],true)
// Approximate study regions on the source meshes. These are not segmented structures.
function region(id,name,xyz,dir,info,opening=false){
 const points={}
 for(const p of parts.filter(p=>p.c===id)){
  const s=p.sd==='I'?-1:1
  points[p.sd||'']=[xyz.map((v,i)=>v*(i?1:s)/1000),dir.map((v,i)=>v*(i?1:s))]
 }
 boneRows[id].push({name,points,info,opening,manual:true})
}
const front=[0,0,1],back=[0,0,-1],topView=[0,1,0],bottomView=[0,-1,0],rightView=[-1,0,0]
region(286,'Ángulo mandibular',[-43,1520,15],rightView,'Unión entre la rama y el cuerpo de la mandíbula.')
region(286,'Proceso condíleo',[-44,1575,7],rightView,'Su cabeza participa en la articulación temporomandibular.')
region(286,'Proceso coronoides',[-40,1565,45],rightView,'Inserción del músculo temporal.')
region(286,'Incisura mandibular',[-44,1559,26],rightView,'Escotadura entre los procesos condíleo y coronoides.')
region(286,'Porción alveolar de la mandíbula',[-21,1530,66],[-1,1,1],'Aloja los alvéolos de los dientes inferiores.')
region(288,'Proceso alveolar del maxilar',[-20,1540,72],[-1,-1,1],'Aloja los alvéolos de los dientes superiores.')
region(288,'Espina nasal anterior',[0,1554,88],front,'Proyección media en el límite inferior de la apertura piriforme.')
region(288,'Margen infraorbitario',[-28,1576,74],front,'Borde inferior de la órbita, compartido con el cigomático.')
region(288,'Apertura piriforme · borde inferior',[-9,1555,85],front,'El conjunto se aprecia en la base del cráneo con ambos maxilares.')
region(111,'Lámina perpendicular del etmoides',[0,1581,58],rightView,'Contribuye al tabique nasal óseo junto con el vómer.')
region(111,'Cornete nasal medio',[-9,1578,59],front,'Parte del laberinto etmoidal.')
region(491,'Proceso cigomático del temporal',[-58,1576,38],rightView,'Porción posterior del arco cigomático.')
region(554,'Proceso temporal del cigomático',[-58,1576,40],rightView,'Porción anterior del arco cigomático.')
for(const [id,y,dx,z] of [[44,1543,30,-16],[45,1529,18,-12]]){
 region(id,'Foramen transverso',[-dx,y,z],topView,'Paso de los vasos vertebrales en esta vértebra.',true)
 region(id,'Proceso transverso',[id===44?-43:-26,y,z],topView,'Proyección lateral de la vértebra.')
 region(id,'Foramen vertebral',[0,y,-23],topView,'Forma parte del canal vertebral.',true)
}
region(45,'Cuerpo vertebral',[0,1526,0],front,'Soporta el diente del axis.')
region(45,'Arco vertebral',[0,1526,-35],topView,'Formado por pedículos y láminas.')
region(45,'Proceso espinoso',[0,1512,-51],back,'Proyección posterior del arco vertebral.')
region(45,'Superficie intervertebral inferior',[0,1519,-9],bottomView,'En contacto con el disco C2–C3.')
region(45,'Cara articular superior',[-14,1536,-8],topView,'Se articula con la masa lateral del atlas.')
region(45,'Cara articular inferior',[-14,1521,-24],bottomView,'Se articula con la vértebra C3.')
region(45,'Proceso articular inferior',[-15,1523,-26],back,'Sostiene la cara articular inferior.')
region(286,'Foramen mandibular',[-36,1543,24],[1,0,0],'En la cara medial de la rama mandibular. Por aquí entra el paquete alveolar inferior.')
region(491,'Conducto auditivo externo · entrada ósea',[-49,1578,-6],rightView,'La porción timpánica forma gran parte de la pared del conducto.')
region(491,'Tubérculo articular',[-50,1574,18],bottomView,'Límite anterior de la fosa mandibular del temporal.')
region(288,'Foramen infraorbitario',[-26,1566,69],front,'Inferior al margen orbitario. Transmite el nervio y los vasos infraorbitarios.')
region(288,'Foramen incisivo · región anterior',[-1,1546,76],bottomView,'En la línea media del paladar duro, posterior a los incisivos centrales.')
region(338,'Foramen palatino mayor · región',[-18,1545,46],bottomView,'Referencia posterolateral del paladar duro, cerca de la unión con el maxilar.')
region(550,'Vómer · vista anterior',[0,1566,80],[.3,0,1],'Porción posteroinferior del tabique nasal óseo.')
region(550,'Vómer · vista posterior',[0,1569,25],[.3,0,-1],'Su borde posterior separa las coanas.')
for(const [id,rows] of Object.entries(boneRows)){
 if(!rows.length)continue
 const old=boneGuide[id]||[]
 const order=id==='194'?['Head of humerus','Greater tubercle','Surgical neck of humerus','Radial groove','Medial epicondyle of humerus','Lateral epicondyle of humerus','Olecranon fossa']:[]
 rows.sort((a,b)=>(order.indexOf(a.key)+1||99)-(order.indexOf(b.key)+1||99)||a.name.localeCompare(b.name,'es'))
 boneGuide[id]=rows.map(row=>{
  const k=norm(row.name)
  const prior=old.find(([name])=>k===norm(name)||k.startsWith(norm(name)+' del '))
  row.info??=prior?.[4]||row.latin
  return [row.name]
 })
}
// Do not put a precise pin on passages without a trustworthy source annotation.
const regionalGuide=[
 ['Foramen lacerum · agujero rasgado',491,'Entre el vértice petroso, el esfenoides y la porción basilar del occipital. La carótida interna pasa sobre su cara superior.'],
 ['Foramen yugular',324,'Entre el temporal y el occipital. Transmite los nervios IX, X y XI y comunica el seno sigmoideo con la vena yugular interna.'],
 ['Fisura orbitaria inferior',457,'Entre el piso y la pared lateral de la órbita. Participan el maxilar, el esfenoides, el cigomático y el palatino.'],
 ['Foramen mastoideo',491,'De posición y presencia variables, próximo a la sutura occipitomastoidea. Puede transmitir una vena emisaria.'],
 ['Foramen estilomastoideo · orificio estilomastoideo',491,'Entre los procesos estiloides y mastoides. Salida del nervio facial del conducto facial.'],
 ['Canal carotídeo del temporal',491,'En la parte petrosa. Su abertura externa se sitúa anterior al foramen yugular.'],
 ['Foramen supraorbitario · variante de la incisura',170,'El paso supraorbitario puede formar una incisura o un foramen. El modelo de referencia identifica la incisura.']
]
function showRegionalGuide(j){
 const [name,id,info]=regionalGuide[j]
 popup(esc(name),'<p>'+esc(info)+'</p><p>Referencia regional sin marcador validado para esta abertura.</p>'+btn('Ver '+esc(nameOf(id)),'modal.close();isolate('+id+')','primary')+btn('Ver cráneo','modal.close();openZone(territoryIndex("Cráneo y mandíbula"))','soft'))
}
