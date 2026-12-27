const extras={car:'Cardio',lin:'Lymph',ner:'Nerv',rep:'Visceral',dig:'Visceral',res:'Visceral',end:'Visceral'}
const zoneSets=[],regionIds={}
for(const [s,g,en,n,d,meshes] of regionalData){
 const id=ANAT_DATA.concepts.length
 regionIds[en]=id
 const c={s,n,g,d,f:[['Fuente geométrica','Z-Anatomy · BodyParts3D']],regional:true}
 ANAT_DATA.concepts.push(c)
 for(const [name,side] of meshes){
  const col=s==='car'?(/vein|venous/i.test(en)?'#426cad':'#c33b43'):({ner:'#e7b245',lin:'#449366',end:'#ac6795',skin:'#ce9982',res:'#7ab1bb',dig:'#ca866a',rep:'#ad7569'})[s]
  ANAT_DATA.parts.push({id:name,c:id,sd:side,en,col})
 }
 let set=zoneSets.find(v=>v.s===s&&v.name===g)
 if(!set){set={s,name:g,ids:[]};zoneSets.push(set)}
 set.ids.push(id)
}
const descriptions={
 578:'Entre la primera costilla y el borde inferior del redondo mayor. Continúa la subclavia y da origen a la braquial.',
 580:'Continuación de la axilar. Desciende en el brazo junto al mediano y se divide en radial y cubital en la fosa del codo.',
 582:'Rama lateral de la braquial. Cruza la tabaquera anatómica y penetra en la palma para formar el arco profundo.',
 584:'Rama medial de la braquial. Da la interósea común y entra en la mano por el canal de Guyon para formar el arco superficial.',
 590:'Continuación de la ilíaca externa distal al ligamento inguinal. Recorre el triángulo femoral y el canal aductor hasta el hiato, donde pasa a llamarse poplítea.',
 592:'Continuación de la femoral detrás de la rodilla. Termina habitualmente en tibial anterior y tronco tibiofibular.',
 594:'Cruza la membrana interósea hacia el compartimento anterior. Tras pasar por el tobillo continúa como dorsal del pie.',
 596:'Desciende con el nervio tibial, pasa detrás del maléolo medial y se divide en plantares medial y lateral.',
 600:'Continuación de la tibial anterior, lateral al tendón del extensor largo del hallux. Su rama profunda contribuye al arco plantar.',
 609:'Arco de predominio cubital situado profundo a la aponeurosis palmar. Origina digitales comunes y comunica con la circulación radial.',
 610:'Las digitales propias recorren los bordes de los dedos junto a nervios digitales y se anastomosan en la pulpa.',
 611:'Ramas del arco palmar superficial. Reciben ramas metacarpianas y se bifurcan para las caras contiguas de los dedos.',
 617:'La gónada queda próxima al infundíbulo de la trompa. La fimbria ovárica se fija al ovario, pero no existe continuidad luminal entre ambos.',
 618:'Desde el útero se distinguen porción uterina, istmo, ampolla e infundíbulo. Las fimbrias ayudan a captar el ovocito liberado en la cavidad peritoneal.',
 455:'Piel del modelo masculino. La superficie externa se estudia aquí por separado de las capas histológicas.',
 614:'Superficie del Visible Human Female. Su postura y proporciones difieren de las del esqueleto compartido. La epidermis y la dermis se estudian en los cortes histológicos.'
}
for(const [i,d] of Object.entries(descriptions))ANAT_DATA.concepts[i].d=d
for(const set of zoneSets){
 const related={
 'Hombro, brazo y mano':[578,579,580,581,582,583,584,585,605,606,609,610,611],
 'Pelvis, muslo y pie':[586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,607,608,612,613],
 'Plexo braquial':[558,559,560,561,562],'Antebrazo y mano':[558,559,560,574,575,576],
 'Plexo lumbosacro y pie':[563,564,565,566,567,568,569,570,571,572,573,577],
 'Colon y mesenterios':[40,388,197],'Boca, faringe y conductos':[110,342,173],
 'Vía aérea superior':[514,518],'Glándulas':[30,350],'Vías seminales':[79,80,86,109,179,365,416,500]
 }[set.name]
 if(related)set.ids.push(...related)
}
const pelvicNotes=[
 'La porción uterina atraviesa la pared del útero. El ostio abdominal está en el extremo libre del infundíbulo. Esta malla de referencia no debe interpretarse como una conexión directa entre ambos ovarios.',
 'Segmento muscular entre fondo e istmo, con cavidad endometrial. Recibe ramas uterinas y anastomosis ováricas.',
 'Porción convexa superior a la entrada de ambas trompas.', 'Ángulos superolaterales donde se insertan las trompas y se relacionan los ligamentos redondos y propios del ovario.',
 'Región de transición entre el cuerpo y el cuello, especialmente distensible durante la gestación.',
 'Se relaciona con el fondo de saco rectouterino y asas intestinales.', 'En relación con la vejiga a través del fondo de saco vesicouterino.',
 'El conducto cervical une la cavidad uterina con la vagina. El uréter pasa bajo la arteria uterina cerca del cuello.',
 'Comunicación proximal del canal cervical con la cavidad uterina.', 'Abertura del conducto cervical en la vagina.',
 'Conducto fibromuscular entre la vejiga y el recto desde el cuello uterino hasta el vestíbulo.', 'El cuello protruye en la vagina y delimita los fondos de saco vaginales.'
]
const adnexa=['La ampolla es la porción más larga y ancha de la trompa y el sitio habitual de fecundación.','Segmento estrecho y muscular situado entre la ampolla y la pared uterina.','Prolongaciones móviles del infundíbulo que ayudan a captar el ovocito. Una fimbria se fija al ovario sin formar un conducto cerrado.','Extremo en embudo abierto a la cavidad peritoneal, próximo al ovario y rodeado por fimbrias.']
const supports=['Receso peritoneal entre vejiga y útero.','Del cuerno uterino al labio mayor a través del conducto inguinal. Ayuda a mantener la anteversión.','Desde el cuello uterino hacia el sacro, contribuye al soporte apical.','Condensación fascial lateral del cuello uterino que contiene vasos uterinos.','Pliegue peritoneal entre ovario y pared lateral de la pelvis que conduce los vasos ováricos.','Une el polo uterino del ovario al útero por debajo de la trompa. No transmite el ovocito.','Doble hoja peritoneal entre el útero y la pared lateral pélvica.','Porción del ligamento ancho que sostiene la trompa uterina.','Pliegue corto que fija el borde mesovárico del ovario al ligamento ancho.']
organGroups[12].ids.forEach((id,i)=>{
 const c=ANAT_DATA.concepts[id]
 c.d=i<12?pelvicNotes[i]:i<14?descriptions[617]+(i===12?' La vena ovárica izquierda suele desembocar en la renal izquierda.':' La vena ovárica derecha suele drenar en la cava inferior.'):i<22?adnexa[(i-14)%4]:i<24?'Rama habitual de la ilíaca interna. Pasa por encima del uréter y asciende por el borde uterino hasta comunicarse con ramas ováricas.':i<26?'Recibe el plexo venoso uterino y drena a la ilíaca interna.':supports[[0,1,1,2,2,3,3,4,4,5,5,6,7,7,8,8][i-26]]
})
const liverNotes=['Impronta del estómago sobre la superficie visceral izquierda.','Relación posterior con la suprarrenal derecha.','Se apoya sobre el polo superior renal derecho.','Contacto con la porción superior del duodeno.','Surco en relación con el esófago abdominal.','Entrada de ramas de la porta y la arteria hepática y salida de los conductos hepáticos. Las venas hepáticas desembocan por separado en la cava inferior.','Impronta próxima a la flexura cólica derecha.','Cápsula fibrosa que se prolonga alrededor de los pedículos portales.','Zona posterior sin revestimiento peritoneal en contacto con el diafragma.','Superficie convexa en relación con el diafragma.','Sector lateral izquierdo inferior, segmento III.','Porción superior del segmento IV medial izquierdo.','Porción medial izquierda identificada por separado en el espécimen.','Sector medial izquierdo inferior, segmento IVb.','Entre la fosa vesicular y la fisura del ligamento redondo. Corresponde en gran parte al segmento IVb.','Sector anterior derecho superior, segmento VIII.','Sector posterior derecho inferior, segmento VI.','Sector posterior derecho superior, segmento VII.','Sector anterior derecho inferior, segmento V.','Segmento I, posterior al hilio. Puede recibir ramas portales de ambos lados y drenar directamente a la cava inferior.','Reflexión peritoneal que delimita el área desnuda.','Pliegue anterior hacia la pared abdominal y diafragma que contiene el ligamento redondo en su borde libre.','Unión lateral de las hojas del ligamento coronario.','Vestigio del conducto venoso fetal entre los lóbulos izquierdo y caudado.','Vestigio de la vena umbilical izquierda.','Borde libre del omento menor. Contiene vía biliar, arteria hepática propia y vena porta.']
organGroups[4].ids.forEach((id,i)=>ANAT_DATA.concepts[id].d=liverNotes[i])
const airwayNotes=['Cartílago par que se sitúa sobre el vértice del aritenoides.','Cartílago par que se sitúa sobre el vértice del aritenoides.','Pivota sobre el cricoides y modifica la posición del pliegue vocal derecho.','Pivota sobre el cricoides y modifica la posición del pliegue vocal izquierdo.','Cresta de la bifurcación traqueal, muy sensible al estímulo tusígeno.','Protege la glotis y proporciona inserción anterior a los ligamentos vocales.','Los anillos incompletos mantienen abierta la tráquea y dejan una pared posterior membranosa.','Anillo completo con lámina posterior y arco anterior. Se sitúa inferior al cartílago tiroides.','Cartílago elástico que contribuye al cierre del vestíbulo durante la deglución.']
airwayNotes.forEach((d,i)=>ANAT_DATA.concepts[organGroups[11].ids[27+i]].d=d)
zoneSets.find(z=>z.s==='skin')?.ids.forEach(i=>ANAT_DATA.concepts[i].s='skin')
const sectionalOptions=[
 ['Colon por segmentos',zoneSets.find(z=>z.name==='Colon y mesenterios').ids.slice(0,4),['dig']],
 ['Laringe y cartílagos',organGroups[11].ids.slice(27,36),['Lung']],
 ['Faringe', ['Nasopharynx','Oropharynx','Laryngopharynx','Epiglottis','Uvula of palate','Tongue'].map(k=>regionIds[k]),['Visceral']],
 ['Arcos de la mano',[582,584,609,610,611,...['Deep palmar arch','Palmar metacarpal arteries','Dorsal metacarpal arteries','Superficial venous palmar arch','Deep venous palmar arch','Palmar digital veins'].map(k=>regionIds[k])],['car']],
 ['Arcos del pie',[594,596,600,601,603,612,613,...['Plantar arch','Deep plantar artery','Plantar metatarsal arteries','Common plantar digital arteries','Dorsal metatarsal arteries','Arcuate artery','Dorsal venous arch of foot','Plantar venous arch'].map(k=>regionIds[k])],['car']]
]
for(const [name,ids,files] of sectionalOptions)zoneSets.push({name,ids,files})
const systemFiles={ner:['ner','pns','Nerv'],car:['car','vas','Cardio'],lin:['lin','Lymph'],dig:['dig','Visceral'],res:['res','Visceral'],end:['end','Visceral'],rep:['rep','Visceral'],skin:['Regions']}
function filesFor(keys,female=false){
 return [...new Set([...keys,...(keys.includes('mus')?[female?'MusclesF22':'Muscles22']:[]),...(female&&keys.includes('dig')?['IleumF']:[]),...(keys.includes('dig')||female&&keys.includes('rep')?['Regions21']:[]),...(keys.some(k=>['dig','mus','res','car','end'].includes(k))?['Regions20']:[])].flatMap(k=>k==='art'&&keys.includes('esq')?['art','JointBones']:!female&&k==='ner'?[...systemFiles.ner,'ThighM']:female&&k==='teg'?['fem','LongHair','Mammary']:female&&k==='mus'?['mus','ChestF']:female&&k==='uri'?['FemaleUrinary']:female&&k==='rep'?['gyn']:systemFiles[k]||[k]))]
}
// Positions are fractions of each surface's height. Raycast to the mesh at runtime.
const skinTargets=[
 ['Frontal region',0,.963,0,.963],['Oral region',0,.902,0,.904],
 ['Presternal region',0,.794,0,.79],['Deltoid region',.112,.806,.114,.809],
 ['Anterior region of arm',.125,.727,.135,.724],
 ['Anterior region of elbow',.13,.637,.158,.663],
 ['Anterior region of forearm',.144,.564,.19,.59],
 ['Palm',.156,.46,.248,.514],
 ['Epigastric region',0,.698,0,.70],['Umbilical region',0,.606,0,.612],
 ['Anterior region of thigh',.057,.388,.065,.389],['Anterior region of knee',.048,.287,.068,.286],
 ['Anterior region of leg',.052,.17,.078,.174],['Dorsum of foot',.055,.031,.085,.032],
 ['Occipital region',0,.94,0,.94,-1],['Posterior region of neck',0,.866,0,.865,-1],
 ['Scapular region',.063,.786,.066,.785,-1],['Posterior region of arm',.125,.73,.135,.724,-1],
 ['Posterior region of forearm',.144,.564,.19,.59,-1],['Dorsum of hand',.156,.46,.248,.514,-1],
 ['Lumbar region',.038,.629,.045,.628,-1],['Sacral region',0,.54,0,.539,-1],
 ['Posterior region of thigh',.057,.388,.065,.389,-1],['Posterior region of knee',.048,.287,.068,.286,-1],
 ['Posterior region of leg',.052,.17,.078,.174,-1],['Heel region',.055,.031,.085,.032,-1]
]
// Specimen labels identify structures. These short notes describe typical adult anatomy.
const specimenNotes={
 0:{0:'Tapiza el párpado inferior y se refleja en el fondo de saco conjuntival inferior.',1:'Cubre la cara interna del párpado superior y continúa hacia el fondo de saco superior.',2:'Recubre la parte anterior de la esclera hasta el limbo corneal. Permite el deslizamiento del párpado.',3:'Límite anterior dentado de la porción fotosensible de la retina.',4:'Unión periférica entre córnea y esclera. Su epitelio alberga células que renuevan la superficie corneal.',5:'Abertura central del iris por donde entra luz. Su tamaño depende de los músculos del iris.',7:'Parte anterior de la úvea que contiene el músculo y los procesos ciliares.',8:'Músculo liso de la acomodación. Al contraerse reduce la tensión zonular y permite visión próxima.',9:'Vía de salida del humor acuoso en el ángulo iridocorneal hacia el canal de Schlemm.',10:'Fluye desde la cámara posterior por la pupila hacia la anterior. Nutre la córnea y el cristalino.',15:'Gel transparente entre cristalino y retina que ocupa la cavidad vítrea.',17:'Pliegues vasculares del cuerpo ciliar cuyo epitelio no pigmentado secreta humor acuoso.',20:'Área central especializada en visión fina, temporal al disco óptico. Contiene la fóvea.',26:'Deprime el ojo, especialmente en abducción. Recibe el III par e interviene en aducción y extorsión.',27:'Eleva el ojo, especialmente en abducción. Recibe el III par y contribuye a la intorsión y aducción.',30:'Segundo par craneal. Los axones de células ganglionares retinianas salen por el disco óptico hacia el quiasma.',31:'Envoltura externa del nervio óptico continua con la duramadre intracraneal y la esclera.'},
 1:['Separa ambos ventrículos y posee porciones muscular y membranosa. El fascículo auriculoventricular se relaciona con la porción membranosa.','Recibe las venas pulmonares y comunica con el ventrículo izquierdo a través de la mitral.','Expulsa sangre a la aorta. Su miocardio grueso vence la resistencia de la circulación sistémica.','Recibe ambas cavas y el seno coronario. Comunica con el ventrículo derecho a través de la tricúspide.','Su infundíbulo dirige la sangre hacia la válvula pulmonar y el tronco pulmonar.','Grupo papilar derecho relacionado con la trabécula septomarginal. Tensa cuerdas de la tricúspide.','Grupo ventricular izquierdo con aporte habitual de ramas de la circunfleja y la interventricular anterior. Sostiene la mitral.','Grupo medial o septal del ventrículo derecho que sostiene la tricúspide mediante cuerdas tendinosas.','Grupo derecho de la pared inferior que tensa cuerdas de la tricúspide en sístole.','Grupo ventricular izquierdo irrigado habitualmente por la interventricular posterior. Sus cuerdas sostienen la mitral.','Válvula semilunar que evita el retorno aórtico al ventrículo izquierdo en diástole. Dos senos originan las coronarias.','Válvula semilunar entre el infundíbulo derecho y el tronco pulmonar. Cierra durante la diástole.','Válvula auriculoventricular izquierda de dos valvas. El aparato subvalvular evita su prolapso en sístole.','Válvula auriculoventricular derecha con valvas anterior, posterior y septal en la descripción clásica.'],
 2:{0:'Cubierta fibrosa que se aplica sobre el parénquima, profunda a la grasa perirrenal.',1:'Entrada medial al seno renal. La disposición habitual de anterior a posterior es vena, arteria y pelvis.',13:'Extensión de corteza entre pirámides medulares. Por ella pasan vasos interlobares.',14:'Contiene corpúsculos renales, túbulos contorneados y rayos medulares.'},
 3:['Extremo izquierdo próximo al hilio esplénico en el ligamento esplenorrenal.','Porción retroperitoneal posterior al estómago. La vena esplénica discurre por detrás.','Proyección de la cabeza que se prolonga detrás de los vasos mesentéricos superiores.','Encajada en el marco duodenal. Su relación con el colédoco explica la ictericia obstructiva por compresión.','Por delante de la confluencia de las venas mesentérica superior y esplénica.','Unión habitual del colédoco y el conducto pancreático principal antes de abrirse en la papila mayor.','El conducto dorsal contribuye al drenaje del cuerpo y la cola. Su extremo duodenal puede persistir como conducto accesorio.','Desde la unión del cístico y el hepático común desciende hacia la segunda porción duodenal.','Recoge secreción del páncreas ventral y suele formar el tramo terminal del conducto principal.'],
 5:['Almacena y concentra bilis en la cara visceral hepática. Recibe la arteria cística, habitualmente de la hepática derecha.','Drena principalmente el hígado funcional derecho y se une al conducto hepático izquierdo.','Drena los segmentos del hígado funcional izquierdo y se une al hepático derecho.','Conduce bilis desde la confluencia hepática hasta la unión con el cístico.',null,null,null,null,'Comunica el cuello vesicular con la vía biliar. Su unión al hepático común forma el colédoco.'],
 6:['Primera porción duodenal desde el píloro hasta la flexura superior. La gastroduodenal pasa por detrás.','Región dilatada adyacente al píloro, también llamada bulbo duodenal.','Segunda porción, a la derecha de la cabeza pancreática. Recibe las papilas mayor y menor.','Músculo liso que regula la llegada de bilis y secreción pancreática al duodeno.','Asciende a la izquierda de la aorta hasta la flexura duodenoyeyunal, sostenida por el músculo suspensorio.','Cruza por delante de la aorta y cava y por detrás de los vasos mesentéricos superiores.','Predominan pliegues circulares altos, pocas arcadas y vasos rectos largos respecto al íleon.','Porción distal con arcadas numerosas y agregados linfoides. Recibe ramas de la mesentérica superior.','Segmento previo a la unión ileocecal. Absorbe sales biliares y vitamina B12 unida al factor intrínseco.'],
 7:['Se relaciona con el fondo gástrico a través del ligamento gastroesplénico.','Convexidad protegida por las costillas izquierdas novena a undécima, separada de ellas por el diafragma.','Reposa junto a la flexura cólica izquierda.','Por aquí entran y salen los vasos esplénicos, cerca de la cola del páncreas.','Se relaciona con el polo superior del riñón izquierdo.'],
 8:['Superficie superior que asciende al llenarse la vejiga.','En el cuello vesical las fibras musculares lisas participan en el control de la salida de orina.','Superficie opuesta al vértice. En la mujer se relaciona con la pared vaginal anterior.','Zona lisa comprendida entre ambos orificios ureterales y el orificio uretral interno.','El uréter derecho sigue un trayecto oblicuo intramural que contribuye a impedir reflujo.','Abertura del uréter izquierdo en el ángulo superolateral del trígono.'],
 9:['Lóbulo izquierdo del órgano linfoide primario donde maduran linfocitos T. Se sitúa detrás del esternón.','Lóbulo derecho del timo en el mediastino anterior y superior. Suele involucionar después de la pubertad.'],
 10:['Fibrocartílagos interpuestos entre fémur y tibia que distribuyen cargas. El medial es menos móvil.','El extremo distal transmite carga a la tibia y articula anteriormente con la patela.','Escotadura posterior entre los cóndilos que aloja los ligamentos cruzados.','Inserción del ligamento que controla el desplazamiento anterior de la tibia.','Inserción del ligamento que limita el desplazamiento posterior tibial.','Margen lateral próximo al cartílago articular.','Área de inserción próxima al epicóndilo lateral, relacionada con el colateral fibular.','Área de inserción próxima al epicóndilo medial, relacionada con el colateral tibial.','Surco anterior que guía el deslizamiento patelar durante la flexoextensión.','Margen medial próximo al cartílago articular.','Cartílago hialino que reduce la fricción y distribuye carga.','Superficie inferior medial en contacto con el compartimento tibial medial.','Superficie inferior lateral que carga sobre el menisco y la meseta lateral.','Porción anterior relacionada con el recorrido de la patela.','Punto de referencia distal del cóndilo medial para valorar el eje articular.','Referencia superior en la región condílea lateral.','Referencia superior en la región condílea medial.','Sesamoideo del aparato extensor que mejora el brazo de palanca del cuádriceps.','La meseta tibial recibe ambos meniscos y soporta la mayor parte de la carga de la pierna.','Su cabeza recibe el tendón del bíceps femoral y el ligamento colateral fibular.','Refuerzo anterolateral que participa en el control rotacional de la rodilla.','Une epicóndilo lateral y cabeza fibular. Resiste el varo.','Desde el vértice patelar a la tuberosidad tibial transmite la fuerza del cuádriceps.','Refuerzo medial adherido en profundidad al menisco medial. Resiste el valgo.','Desde la región intercondílea anterior tibial al cóndilo femoral lateral. Resiste la traslación anterior tibial.','Desde la región intercondílea posterior tibial al cóndilo femoral medial. Resiste la traslación posterior tibial.']
}
for(const [m,o] of organGroups.entries())o.ids.forEach((id,i)=>{
 const c=ANAT_DATA.concepts[id]
 if(!c.d.startsWith('Human Reference Atlas'))return
 if(m===2&&i>=2&&i<=12)c.d='Porción cónica de médula renal. Los colectores convergen en la papila y vierten orina al cáliz menor. La letra distingue la pirámide en este espécimen.'
 else if(m===11){
  const part=ANAT_DATA.parts.find(p=>p.c===id).en
  if(i<27&&!part.includes('hilum'))c.n='Segmento '+c.n.toLowerCase()
  c.d=part.includes('hilum')?'Área de paso de bronquios, vasos pulmonares y bronquiales, nervios y linfáticos hacia la raíz del pulmón.':i<27?'Unidad pulmonar ventilada por un bronquio segmentario y perfundida por una rama segmentaria de la arteria pulmonar. Las venas discurren entre segmentos.':i===64?'Conducto aéreo reforzado por cartílago que se divide en los bronquios principales a nivel de la carina.':i===63?'Las placas cartilaginosas mantienen abierta la vía aérea bronquial y disminuyen hacia los bronquiolos.':part.includes('main')?'Rama de la bifurcación traqueal que da origen a bronquios lobares.':part.includes('lobar')?'Conduce aire al lóbulo correspondiente y se divide en bronquios segmentarios.':'Conduce aire al segmento broncopulmonar correspondiente y se ramifica dentro del parénquima.'
 }else c.d=specimenNotes[m]?.[i]||(m===5?specimenNotes[3][i+1]:null)||c.d
})

// Keep published IDs stable and add focused groups without duplicating geometry.
zoneSets.push(...zoneSets.splice(17,7)) // Preserve region shortcuts from v4.
const territoryIndex=name=>zoneSets.findIndex(z=>z.name===name)
zoneSets[territoryIndex('Arcos de la mano')].ids.push(...zoneSets[territoryIndex('Red dorsal y palmar')].ids)
zoneSets[territoryIndex('Arterias encefálicas')].ids.unshift(...zoneSets[0].ids.slice(1,10))
zoneSets.push({name:'Reparos óseos',s:'esq',ids:[194,129,515,387,66,531,130]})
// Approximate lateral, superior and anterior fractions of each bone's own bounds.
const boneGuide={
 194:[
  ['Cabeza del húmero',.11,.94,.37,'Se articula con la cavidad glenoidea.'],
  ['Tubérculo mayor',.46,.94,.57,'Inserción del supraespinoso, infraespinoso y redondo menor.'],
  ['Cuello quirúrgico',.34,.837,.78,'Distal a los tubérculos. El nervio axilar rodea su cara posterior.'],
  ['Surco del nervio radial',.52,.53,.1,'Trayecto oblicuo posterior del nervio radial con la arteria profunda del brazo.'],
  ['Epicóndilo medial',.37,.066,.36,'Origen común de músculos flexores. El nervio cubital pasa por detrás.'],
  ['Epicóndilo lateral',.99,.079,.21,'Origen común de músculos extensores del antebrazo.'],
  ['Fosa del olécranon',.65,.1,.02,'Recibe el olécranon en la extensión.']],
 129:[
  ['Cabeza del fémur',.18,.95,.65,'Se articula con el acetábulo.'],
  ['Cuello del fémur',.45,.91,.65,'Conecta la cabeza con la región trocantérica.'],
  ['Trocánter mayor',.98,.93,.45,'Inserción del glúteo medio en su cara lateral.'],
  ['Cóndilo medial del fémur',.08,.05,.1,'Se articula con la meseta tibial medial.'],
  ['Cóndilo lateral del fémur',.7,.05,.1,'Superficie articular lateral de la rodilla.']],
 515:[
  ['Tuberosidad tibial',.45,.88,.99,'Inserción del ligamento patelar.'],
  ['Cóndilo lateral de la tibia',.9,.97,.54,'Se relaciona con el cóndilo femoral lateral.'],
  ['Maléolo medial',.18,.02,.52,'Forma la pared medial de la mortaja del tobillo.']],
 387:[['Cabeza del radio',.16,.97,.22,'Gira dentro del ligamento anular.'],['Apófisis estiloides del radio',.99,.01,.77,'Proyección lateral del extremo distal.']],
 66:[['Extremo esternal',.01,.26,.98,'Se articula con el manubrio.'],['Extremo acromial',.99,.6,.1,'Se articula con el acromion.']],
 531:[['Olécranon',.15,.99,.05,'Inserción del tríceps braquial.'],['Cabeza de la ulna',.76,.04,.75,'Se articula con la incisura cubital del radio.']],
 130:[['Cabeza de la fíbula',.5,.97,.2,'Recibe el tendón del bíceps femoral.'],['Maléolo lateral',.74,.02,.45,'Estabiliza lateralmente la articulación del tobillo.']]
}
