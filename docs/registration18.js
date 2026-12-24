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
ANAT_DATA.concepts[616].d='Conducto fibromuscular posterior a la uretra y la vejiga, anterior al recto. Se extiende del cuello uterino al vestíbulo. El orificio vaginal y los labios vulvares no tienen mallas independientes en este espécimen.'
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
