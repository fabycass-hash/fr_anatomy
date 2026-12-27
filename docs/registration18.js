// Append only. Persisted quiz and landmark IDs refer to the preceding tables.
ANAT_DATA.systems.push({k:'art',n:'Articulaciones y ligamentos',layer:2,c:'#8caeb5',d:'Cápsulas, ligamentos, meniscos y rodetes articulares.'})
const register18=(s,n,g,d,entries)=>{
 const c=ANAT_DATA.concepts.length
 ANAT_DATA.concepts.push({s,n,g,d,regional:true,f:[['Geometría','Z-Anatomy · modelo de referencia adaptado. Los límites de las mallas no equivalen a territorios completos.']]})
 for(const [id,sd,en,col] of entries)ANAT_DATA.parts.push({id,c,sd,en,col})
 return c
}
const bilateral18=(key,en,col)=>['D','I'].map(sd=>[key+sd,sd,en,col])
for(const [region,bones,rows] of jointRegions){
 const members=rows.map(([key,en,n])=>{
  const capsule=n.startsWith('Cápsula')
  const pad=n.startsWith('Cuerpo adiposo')
  const fibro=/^(Menisco|Labrum|Disco)/.test(n)
  const d=capsule?'La capa fibrosa envuelve la articulación. La membrana sinovial reviste la superficie interna no cubierta por cartílago articular y produce líquido sinovial. La malla muestra la envoltura conjunta.':
   pad?'Almohadilla grasa profunda al ligamento patelar, intracapsular y extrasinovial.':
   n==='Menisco medial'?'Fibrocartílago en C sobre el platillo tibial medial, unido a la cápsula y a fibras profundas del ligamento colateral tibial.':
   n==='Menisco lateral'?'Fibrocartílago casi circular del platillo lateral. El tendón del poplíteo lo separa del ligamento colateral fibular.':
   n==='Ligamento cruzado anterior'?'Desde el área intercondílea anterior de la tibia a la cara medial del cóndilo lateral del fémur. Limita el desplazamiento anterior de la tibia.':
   n==='Ligamento cruzado posterior'?'Desde el área intercondílea posterior de la tibia a la cara lateral del cóndilo medial femoral. Limita el desplazamiento posterior de la tibia.':
   fibro?'Estructura fibrocartilaginosa que aumenta la congruencia articular y participa en la transmisión de cargas.':
   'Banda de tejido conjuntivo que contribuye a la estabilidad de la región articular. Examina sus relaciones con las superficies óseas.'
  return register18('art',n,region,d,bilateral18(key,en,capsule?'#cbb69a':pad?'#eaba56':fibro?'#83bac6':'#e3d9bd'))
 })
 const adjacent=({Rodilla:[131,159,276,263,41,262,294],Tobillo:[27,300]})[region]||[]
 for(const number of adjacent)members.push(ANAT_DATA.parts.find(p=>p.id==='MYO'+number+'D').c)
 for(const side of ['D','I'])zoneSets.push({s:'art',side,name:region+' · articulaciones · '+(side==='D'?'derecha':'izquierda'),files:adjacent.length?['art','esq','Myology']:['art','esq'],ids:[...members,...bones],capsules:members.filter(i=>ANAT_DATA.concepts[i].n.startsWith('Cápsula'))})
}
systemFiles.car.push('Vessels18')
systemFiles.ner.push('Nerve18','Plexus18')
systemFiles.res.push('Cricoid')
const cricoid=register18('res','Cartílago cricoides','Laringe','Anillo completo entre el cartílago tiroides y la tráquea. Presenta un arco anterior estrecho y una lámina posterior alta.',[['CRICOID','','Cricoid cartilage','#96bdc1']])
const branchesByName={}
for(const [s,key,g,en,n,d] of newBranches){
 const c=register18(s,n,g,d,bilateral18(key,en,s==='ner'?'#ecc56e':en.includes('vein')?'#385baf':'#bb3843'))
 branchesByName[en]=c
 if(s==="car")primaryVessels.set(n,c)
 let z=zoneSets.find(z=>z.s===s&&z.name===g)
 if(!z){z={name:g,s,ids:[]};zoneSets.push(z)}
 z.ids.push(c)
}
const thoracicVeins=[branchesByName['Superior epigastric veins'],branchesByName['Musculophrenic veins'],1395,49,486]
for(const side of ['D','I']){
 const label=side==='D'?'derecho':'izquierdo'
 zoneSets.push({s:'car',name:'Retorno torácico interno · lado '+label,side,route:true,ids:thoracicVeins})
 zoneSets.push({s:'car',name:'Irrigación torácica interna · lado '+label,side,route:true,ids:[474,1392,1393,1394]})
 zoneSets.push({s:'ner',name:'Territorios sensitivos del muslo · lado '+label,side,files:['ner','esq'],ids:[1001,1004,branchesByName['Anterior cutaneous branches of femoral nerve'],563,188,129,346]})
}
ANAT_DATA.concepts[1001].d='Nervio sensitivo de L2 y L3. Cruza el ilíaco, pasa cerca de la espina ilíaca anterosuperior y se distribuye en la piel anterolateral del muslo. No inerva músculos. El patrón de ramificación varía.'
ANAT_DATA.concepts[1395].d='Las venas musculofrénicas y epigástricas superiores contribuyen a su origen. Ascienden en la cara profunda de la pared torácica anterior y drenan habitualmente en la vena braquiocefálica del mismo lado.'
systemFiles.end.push('Thyroid18')
systemFiles.car.push('Thorax18')
const thyroidIds=[
 register18('end','Lóbulo tiroideo','Tiroides','Cada lóbulo se sitúa anterolateral a la vía aérea, en relación posterior con las paratiroides y el nervio laríngeo recurrente.',bilateral18('Thy','Thyroid lobe','#b15d6b')),
 register18('end','Istmo de la tiroides','Tiroides','Puente glandular anterior a la tráquea. La división de la malla en istmo y lóbulos es orientativa.',[['ThyBridge','','Thyroid isthmus','#cb7974']]),
 register18('end','Lóbulo piramidal de la tiroides · variante','Tiroides','Prolongación superior inconstante de tejido tiroideo. Se conserva la variante del espécimen original en esta vista opcional.',[['ThyVariant','','Pyramidal lobe','#ca8c87']])
]
const thyroidZone=zoneSets.length
zoneSets.push({s:'end',files:['end','res'],name:'Tiroides, paratiroides y laringe',ids:[...thyroidIds,1040,1041,514,cricoid,518]})
for(const z of zoneSets)if(z.ids.includes(1045))z.ids=z.ids.flatMap(i=>i===1045?thyroidIds.slice(0,2):[i])
const junction=ANAT_DATA.concepts.length
ANAT_DATA.concepts.push({s:'rep',n:'Unión cervicovaginal',g:'Visible Human Female · HRA',d:'Zona en que el cuello del útero se proyecta en el extremo superior de la vagina. Los recesos que rodean el cuello forman el fórnix vaginal.',f:[['Fuente','HuBMAP · VH Female v1.2']]})
ANAT_DATA.parts.find(p=>p.id==='FR125').c=junction
ANAT_DATA.concepts[616].n='Vagina · conducto vaginal'
for(const z of zoneSets)if(z.female&&z.ids.includes(616))z.ids.push(junction)

// Regional replacements share identifiers with the original geometry.
const canal20=register18('dig','Conducto anal','Región anorrectal','Continúa el recto desde la unión anorrectal hasta el ano. El puborrectal forma un cabestrillo en su extremo superior.',[['Canal20','','Anal canal','#c48077']])
const internal20=register18('dig','Músculo esfínter interno del ano','Región anorrectal','Engrosamiento involuntario de la capa circular lisa. Mantiene gran parte de la presión de reposo.',[['Internal20','','Internal anal sphincter','#bc695c']])
const colorectal20=[1017,1018,1019,1020,388,canal20,internal20,123]
for(const z of zoneSets){
 if(z.name==='Colon por segmentos')z.ids=colorectal20.slice(0,6)
 if(z.name==='Colon y mesenterios')z.ids.push(canal20,internal20)
}
zoneSets.push({name:'Unión anorrectal y esfínteres',s:'dig',files:['dig','mus'],ids:colorectal20.slice(4)})
const regionalNotes20={
 1017:['Desde el ciego hasta la flexura cólica derecha.','Ramas ileocólica y cólica derecha de la mesentérica superior. Retorno por venas homónimas al sistema porta.','Fibras vagales y simpáticas del plexo mesentérico superior.'],
 1018:['Entre las flexuras cólicas derecha e izquierda.','Cólica media en la porción proximal y cólica izquierda en la distal. Las venas siguen esos territorios mesentéricos.','El territorio vagal da paso al de los esplácnicos pélvicos cerca de la unión de los dos tercios proximales con el distal.'],
 1019:['Desde la flexura izquierda hasta la transición al sigmoide en la fosa ilíaca izquierda.','La cólica izquierda nace de la mesentérica inferior. Retorno por la vena mesentérica inferior.','Plexo mesentérico inferior y fibras parasimpáticas de los esplácnicos pélvicos.'],
 1020:['Asa móvil suspendida del mesocolon sigmoideo. Continúa con el recto aproximadamente a nivel de S3.','Las arterias sigmoideas proceden de la mesentérica inferior. Las venas sigmoideas drenan a la mesentérica inferior.','Plexos mesentérico inferior e hipogástricos. Parasimpático por esplácnicos pélvicos S2–S4.'],
 388:['Desde la unión rectosigmoidea hasta la unión anorrectal.','Rectal superior y aportes variables de las rectales medias. Retorno superior portal y medio sistémico.','Plexos hipogástricos inferiores, con parasimpático sacro S2–S4.'],
 123:['Músculo estriado de control voluntario alrededor del conducto anal.','Vasos rectales inferiores del territorio pudendo interno.','Ramos rectales inferiores del pudendo y contribuciones sacras directas.'],
 [internal20]:[ANAT_DATA.concepts[internal20].d,'Aportes rectales superiores e inferiores.','Control autónomo y entérico. El reflejo rectoanal inhibitorio relaja este esfínter.'],
 [canal20]:[ANAT_DATA.concepts[canal20].d,'La línea pectínea separa dos territorios predominantes de drenaje venoso, portal superior y sistémico inferior.','Sensibilidad visceral superior y somática inferior por los nervios rectales inferiores.']
}
for(const [id,[d,v,n]] of Object.entries(regionalNotes20)){
 const c=ANAT_DATA.concepts[id]
 c.d=d
 c.f=[['Irrigación y drenaje',v],['Inervación',n],['Modelo','Límites didácticos. Esfínteres esquemáticos. Las relaciones descritas no implican que todas las ramas estén modeladas.']]
}
for(const z of zoneSets)if(z.ids.includes(1596)){
 z.ids=z.ids.map(i=>i===1596?123:i)
 z.files=[...new Set([...(z.files||[z.s]),'mus'])]
}
ANAT_DATA.concepts[cricoid].f=[
 ['Orientación','Arco estrecho anterior y lámina ancha posterior. El borde inferior se une al primer cartílago traqueal por el ligamento cricotraqueal.'],
 ['Relaciones','La región poscricoidea de la laringofaringe queda por detrás y se continúa con el esófago. El istmo tiroideo cruza la tráquea más abajo.'],
 ['Modelo','El intervalo entre el cricoides y la tráquea corresponde a una unión ligamentosa que no está segmentada.']
]

// v21. Keep numeric identifiers used by the course. Each HRA component
// retains its source mesh and can be selected independently in the atlas.

const uterine21=[615],tubal21=[618]
function component21(keys,n,d,group){

 const c=ANAT_DATA.concepts.length
 ANAT_DATA.concepts.push({s:'rep',n,d,g:'Visible Human Female · '+group,f:[['Fuente','HuBMAP Human Reference Atlas · Visible Human Female. Las superficies de referencia pueden compartir límites.']]})
 for(const key of keys)ANAT_DATA.parts.find(p=>p.id===key).c=c
 return c
}
for(const [key,n,d] of [
 [114,'Orificio uterino de la tuba','Comunicación de la tuba con la cavidad uterina, en el ángulo superolateral del útero.'],
 [116,'Fondo uterino','Porción convexa superior a la línea que une las entradas de las tubas uterinas.'],
 [117,'Cuernos uterinos','Ángulos superolaterales del cuerpo donde se continúan las tubas uterinas.'],
 [118,'Segmento uterino inferior','Zona de transición hacia el cuello. Durante la gestación el istmo se expande y contribuye al segmento inferior.'],
 [119,'Pared posterior del útero','Mira hacia el fondo de saco rectouterino y se relaciona con asas intestinales.'],
 [120,'Pared anterior del útero','Se relaciona con la vejiga y el fondo de saco vesicouterino.'],
 [121,'Cuello uterino','Su porción vaginal se proyecta en el extremo superior de la vagina. El canal cervical comunica ambos orificios.'],
 [122,'Orificio interno del cuello uterino','Límite superior del canal cervical hacia la cavidad uterina.'],
 [123,'Orificio externo del cuello uterino','Abertura del canal cervical en la vagina.']
])uterine21.push(component21(['FR'+key],n,d,'Útero'))
for(const [i,n,d] of [
 [1,'Istmo de la tuba uterina','Porción estrecha próxima al útero.'],
 [2,'Fimbrias de la tuba uterina','Prolongaciones del infundíbulo próximas al ovario. No existe una unión luminal directa con el ovario.'],
 [3,'Infundíbulo de la tuba uterina','Extremo distal en forma de embudo que se abre a la cavidad peritoneal.']
])tubal21.push(component21(['FR'+(128+i),'FR'+(132+i)],n,d,'Tubas uterinas'))
Object.assign(ANAT_DATA.concepts[615],{n:'Cuerpo del útero',d:'Porción central entre el fondo y el istmo. El endometrio reviste la cavidad y el miometrio constituye la pared muscular.'})
Object.assign(ANAT_DATA.concepts[618],{n:'Ampolla de la tuba uterina',d:'Segmento dilatado entre el istmo y el infundíbulo. Es el lugar habitual de fecundación.'})
for(const p of ANAT_DATA.parts)if(p.id==='FR126'||p.id==='FR127')p.sd=p.id==='FR126'?'I':'D'
const vulva21=[]
for(const [key,n,d,paired,external,col] of [
 ['Major','Labio mayor de la vulva','Pliegue cutáneo lateral con tejido adiposo. Delimita la hendidura vulvar.',true,true,'#b67967'],
 ['Minor','Labio menor de la vulva','Pliegue medial que delimita el vestíbulo vulvar.',true,true,'#bd7776'],
 ['GlansCl','Glande del clítoris','Porción distal externa del clítoris, anterior al orificio uretral.',false,true,'#ad6067'],
 ['BodyCl','Cuerpo del clítoris','Porción profunda formada por la unión de los cuerpos cavernosos.',false,false,'#914953'],
 ['Crus','Pilar del clítoris','Raíz par que discurre a lo largo de la rama isquiopúbica.',true,false,'#9d535e'],
 ['Bulb','Bulbo del vestíbulo','Tejido eréctil par lateral al orificio vaginal, profundo al músculo bulboesponjoso.',true,false,'#784660'],
 ['Vestibule','Vestíbulo de la vagina','Espacio entre los labios menores donde desembocan la uretra y la vagina.',false,false,'#bc7774'],
 ['Introitus','Orificio vaginal','Abertura de la vagina en el vestíbulo, posterior al orificio uretral externo.',false,false,'#ac635e'],
 ['Meatus','Orificio uretral externo femenino','Desembocadura de la uretra en el vestíbulo, entre el clítoris y el orificio vaginal.',false,false,'#b67757']
]){
 const c=register18('rep',n,'Vulva y periné',d,paired?bilateral18(key,n,col):[[key,'',n,col]])
 ANAT_DATA.concepts[c].f=[['Reconstrucción didáctica','Esquema tridimensional de relaciones regionales. No es una segmentación individual del espécimen.']]
 vulva21.push(c)
 if(external)skinAppendages.push(c)
}
const isFemale21=c=>c.g.startsWith('Visible Human Female')||c.g==='Vulva y periné'
skinAppendages.push(250)
ANAT_DATA.concepts[250].n='Labios de la boca'
ANAT_DATA.concepts[616].d='Conducto fibromuscular desde el vestíbulo hasta el cuello uterino. Los labios y el clítoris son estructuras de la vulva.'
for(const z of zoneSets)if(z.female&&z.ids.includes(615))z.ids=z.ids.flatMap(i=>i===615?uterine21:i===618?tubal21:[i])
const uterusZone21=zoneSets.length
zoneSets.push({s:'rep',female:true,name:'Útero y unión cervicovaginal',files:['rep'],ids:[...uterine21,junction,616]})
zoneSets.push({s:'rep',female:true,name:'Tubas uterinas y ovarios',files:['rep'],ids:[...tubal21,617,615,uterine21[3]]})
zoneSets.push({s:'rep',female:true,inferior:true,name:'Vulva y periné · esquema',files:['rep','uri'],ids:[...vulva21,544,616]})
const oral21=register18('dig','Revestimiento lateral de la cavidad oral','Boca','Continuación lateral de la mucosa oral, anterior al istmo de las fauces.',[['Buccal21','','Oral lining','#b97672']])
ANAT_DATA.concepts[oral21].f=[['Modelo','Separación topográfica aproximada del revestimiento oral y la pared faríngea.']]
zoneSets.push({s:'dig',name:'Paladar y orofaringe',files:['dig','esq'],ids:[288,338,1879,1030,1031,1029,oral21]})

// Same anatomical description in regional dissection and whole-body picking.
// The superior fibres descend toward the clavicle. Inferior fibres ascend.
for(const [body,region,origin,insertion,action] of [
 [91,1548,'Línea nucal superior, protuberancia occipital externa y ligamento nucal','Tercio lateral de la clavícula','Eleva la escápula y participa en su rotación superior.'],
 [521,1852,'Apófisis espinosas de C7 y vértebras torácicas superiores','Acromion y espina de la escápula','Retrae la escápula.'],
 [43,1575,'Apófisis espinosas torácicas medias e inferiores hasta T12','Extremo medial de la espina de la escápula','Desciende la escápula y participa en su rotación superior.'],
 [355,1726,'Fascia que cubre el pectoral mayor y el deltoides','Borde inferior de la mandíbula y tejidos de la parte inferior de la cara','Tensa la piel del cuello y ayuda a deprimir el labio inferior y la mandíbula.'],
 [326,1706,'Porción lateral de la línea nucal superior y región mastoidea','Aponeurosis epicraneal','Retrae el cuero cabelludo y tensa la aponeurosis epicraneal.']
]){
 const nerve=body===355?'Ramo cervical del nervio facial (VII)':body===326?'Nervio auricular posterior, ramo del facial (VII)':'Nervio accesorio (XI), motor. Ramos cervicales C3 y C4 para la propiocepción.'
 for(const id of [body,region])Object.assign(ANAT_DATA.concepts[id],{
  n:ANAT_DATA.concepts[body].n,d:action,
  f:[['Origen',origin],['Inserción',insertion],['Inervación',nerve]]
 })
}
zoneSets.push({s:'mus',name:'Trapecio por porciones',files:['mus'],ids:[43,91,521]})
zoneSets.push({s:'mus',name:'Occipitofrontal y aponeurosis epicraneal',files:['mus'],ids:[39,171,326]})

// Structures appended after the persisted atlas ids. Teaching reliefs have independent scales.
systemFiles.ner.push('Gray23')
const gray23=register18('ner','Sustancia gris medular','Médula espinal','Las astas anteriores contienen motoneuronas somáticas. En las posteriores se procesa información sensitiva. La comisura gris une ambas mitades. Contorno interno esquemático.',[['CordGray23','','Spinal gray matter','#95615a']])
ANAT_DATA.concepts[557].g='Médula espinal'
ANAT_DATA.concepts[557].d='Los cordones anterior, lateral y posterior contienen vías ascendentes y descendentes. Oculta la sustancia blanca para ver la sustancia gris.'
zoneSets.push({s:'ner',name:'Médula espinal · sustancias blanca y gris',ids:[557,gray23]})
function relief23(s,name,rows){
 const ids=rows.map(([key,n,d,col])=>register18(s,n,name,d,(Array.isArray(key)?key:[key]).map(k=>[k,'',n,col||'#e7bd69'])))
 zoneSets.push({s,name,ids})
 return ids
}
const pair23=k=>[k+'0',k+'1']
const transverse23=relief23('Section23','Médula · corte transversal esquemático',[
 ['White23','Sustancia blanca','Rodea la sustancia gris. Contiene tractos ascendentes y descendentes.','#f2deb9'],
 [pair23('DorsalHorn'),'Asta posterior','Procesa aferencias sensitivas. La raíz posterior entra por la región posterolateral.','#a36760'],
 [pair23('VentralHorn'),'Asta anterior','Contiene los somas de motoneuronas somáticas. Sus axones salen por la raíz anterior.','#a36760'],
 ['GrayBridge','Comisura gris','Une las dos mitades de la sustancia gris alrededor del conducto central.','#a36760'],
 ['Canal23','Conducto central','Conducto revestido por epéndimo. Puede obliterarse en el adulto.','#4293b3'],
 [pair23('Sensory'),'Raíz posterior','Conduce fibras aferentes desde el ganglio espinal hacia la médula.','#75a5cb'],
 [pair23('Ganglion'),'Ganglio espinal','Contiene los cuerpos de neuronas sensitivas seudounipolares.','#7398bc'],
 [pair23('Motor'),'Raíz anterior','Conduce eferencias motoras somáticas y, en niveles determinados, autónomas preganglionares.','#c85949'],
 [pair23('Spinal'),'Nervio espinal','La unión de las raíces forma un nervio corto y mixto.'],
 [pair23('DorsalRamus'),'Ramo posterior','Mixto. Inerva músculos profundos del dorso y piel de la región dorsal.'],
 [pair23('VentralRamus'),'Ramo anterior','Mixto. Se distribuye en la pared anterolateral del tronco y en los miembros.']
])
const series23=(k,ns)=>ns.map(j=>k+j)
const retinal23=relief23('Retina23','Retina · esquema celular',[
 [series23('Pigment',[0,1,2,3,4,5,6]),'Epitelio pigmentario','Absorbe luz dispersa y fagocita discos de los segmentos externos de los fotorreceptores.','#79463b'],
 [series23('Rod',[0,2,3,5,6]),'Bastón','Fotorreceptor de elevada sensibilidad en condiciones de poca luz.','#e8be94'],
 [series23('Cone',[1,4]),'Cono','Participa en la discriminación cromática y la visión de alta agudeza.','#c66f4d'],
 [series23('Bipolar',[0,1,2,3,4,5,6]),'Célula bipolar','Interviene en el relevo entre fotorreceptores y circuitos de salida de la retina.','#c992a4'],
 [series23('RetGanglion',[0,1,2,3,4,5,6]),'Célula ganglionar de la retina','Sus axones convergen en el disco óptico y forman el nervio óptico.','#aa7569']
])
const plexus23=relief23('PlexusMap23','Plexo braquial · organización esquemática',[
 ...['C5','C6','C7','C8','T1'].map((x,j)=>['Root23_'+j,'Ramo anterior de '+x,'Raíz del plexo. Contribuye al tronco '+['superior','superior','medio','inferior','inferior'][j]+'.']),
 ...['superior','medio','inferior'].flatMap((n,j)=>[
 ['Trunk23_'+j,'Tronco '+n,'Recibe fibras de '+['C5 y C6','C7','C8 y T1'][j]+'. Se divide en una división anterior y otra posterior.'],
 ['AntDiv23_'+j,'División anterior del tronco '+n,'Contribuye al fascículo '+(j===2?'medial.':'lateral.'),'#df9662'],
 ['PostDiv23_'+j,'División posterior del tronco '+n,'Contribuye al fascículo posterior.','#ba8a64']]),
 ...['lateral','posterior','medial'].map((n,j)=>['Cord23_'+j,'Fascículo '+n,'Relación con la segunda porción de la arteria axilar. '+['Origina el musculocutáneo y la raíz lateral del mediano.','Origina los nervios axilar y radial.','Origina el ulnar y la raíz medial del mediano.'][j]]),
 ...['Nervio musculocutáneo','Raíz lateral del nervio mediano','Raíz medial del nervio mediano','Nervio ulnar','Nervio axilar','Nervio radial','Nervio mediano'].map((n,j)=>[j===6?'Median23':'End23_'+j,n,['Inerva el compartimento anterior del brazo.','Procede del fascículo lateral.','Procede del fascículo medial.','Inerva el flexor ulnar del carpo y gran parte de la musculatura intrínseca de la mano.','Inerva el deltoides y el redondo menor.','Inerva los compartimentos posteriores del brazo y del antebrazo.','Se forma por dos raíces. Inerva la mayor parte de los flexores del antebrazo.'][j]])
])
for(const [i,d] of [[982,'Suele proceder de C5. Inerva los romboides y puede contribuir a la inervación del elevador de la escápula.'],[983,'Recibe habitualmente C5–C7 e inerva el serrato anterior. Su lesión puede producir escápula alada.'],[985,'Ramo del fascículo posterior que inerva el dorsal ancho.'],[988,'Nace del fascículo posterior e inerva la porción superior del subescapular.'],[989,'Nace del fascículo posterior e inerva el subescapular y el redondo mayor.']])ANAT_DATA.concepts[i].d=d
const levels23=relief23('Levels23','Médula · 31 niveles esquemáticos',
 [['C',8,'cervical'],['T',12,'torácico'],['L',5,'lumbar'],['S',5,'sacro'],['Co',1,'coccígeo']]
 .flatMap(([k,n,region])=>Array.from({length:n},(_,i)=>[k+(i+1),region]))
 .map(([code,region],j)=>[['Level23_'+j,'Exit23_'+j+'R','Exit23_'+j+'L'],'Segmento '+code,'Nivel '+region+' asociado al par de nervios espinales '+code+'. '+(j<7?'El nervio sale por encima de la vértebra correspondiente.':j===7?'C8 sale entre C7 y T1.':j<24?'Desde T1 los nervios salen por debajo de la vértebra correspondiente.':'Las raíces sacras y coccígeas descienden en la cola de caballo.'),['#e1b58d','#eacba4'][j%2]]))
