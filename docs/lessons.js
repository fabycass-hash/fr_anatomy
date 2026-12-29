const introTitles=['Posición anatómica','Decúbitos','Planos y cortes','Direcciones anatómicas','Cavidades y membranas']
const histTitles=['Epitelios','Tejido conjuntivo','Cartílago y sangre','Músculo','Tejido nervioso']
modules.push(['Histología','layers','teg',histTitles.join('|'),[[],[],[],[],[]]])
const illustrated=`108|En la figura de frente, ¿cómo se orientan las superficies palmares en posición anatómica?|Anteriormente|Medialmente|Posteriormente|Inferiormente|El antebrazo está en supinación y la palma mira anteriormente.
107|En posición anatómica, ¿cómo se sitúa el hombro respecto al esternón?|Lateral|Medial|Distal|Profundo|La distancia al plano mediano es mayor en el hombro que en el esternón.
108|Al adoptar la posición de referencia, ¿qué dedo queda más lateral?|Pulgar|Índice|Anular|Meñique|El pulgar apunta lateralmente, en el lado radial.
108|¿Qué detalle de la figura de perfil corresponde a la postura de referencia?|Mirada horizontal y anterior|Cuello en flexión máxima|Cabeza girada a la derecha|Mentón sobre el esternón|La cabeza está erguida y la mirada se dirige al frente.
107|Con las palmas hacia delante, ¿qué superficie del antebrazo queda posterior?|Extensora|Flexora|Radial|Ulnar|El compartimento extensor ocupa la región posterior del antebrazo.
sup|Identifica la posición representada con el dorso apoyado.|Decúbito supino|Decúbito prono|Decúbito lateral derecho|Bipedestación|En supino el dorso se apoya en la superficie.
pro|Identifica la posición de la figura con el abdomen apoyado.|Decúbito prono|Decúbito supino|Sedestación|Decúbito lateral izquierdo|En prono la parte anterior del tronco queda hacia el soporte.
sup|Una persona acostada sobre la espalda eleva el brazo hacia el techo. ¿En qué dirección anatómica lo mueve respecto al tronco?|Anterior|Posterior|Caudal|Lateral|La dirección anterior se mantiene aunque cambie la orientación respecto al suelo.
pro|En la posición ilustrada, ¿qué relieve es palpable superficialmente en la línea media dorsal?|Apófisis espinosas|Apófisis xifoides|Sínfisis púbica|Manubrio esternal|Las espinosas se proyectan hacia el dorso, expuesto en prono.
107|Al girar desde supino hasta apoyar el hombro y la cadera izquierdos, ¿cómo se denomina la postura final?|Decúbito lateral izquierdo|Decúbito lateral derecho|Decúbito prono|Posición anatómica|El lado apoyado da nombre al decúbito lateral.
109|¿Qué plano divide el cuerpo en mitades derecha e izquierda?|Sagital medio|Parasagital|Coronal|Transversal|Solo el plano mediano pasa por la línea media dividiendo el cuerpo en mitades laterales.
109|Un corte separa las porciones anterior y posterior del tórax. ¿Qué plano sigue?|Coronal|Sagital|Transversal|Oblicuo|El plano frontal o coronal se extiende de lado a lado en sentido vertical.
109|Una TC muestra un corte horizontal por el ombligo. ¿Qué plano se representa?|Transversal|Frontal|Mediano|Parasagital|Un plano transversal separa porciones superior e inferior.
109|El corte es paralelo al plano medio y atraviesa el ojo derecho. ¿Qué término es más preciso?|Parasagital|Mediano|Coronal|Axial|Los cortes parasagitales están desplazados respecto al plano mediano.
109|Una reconstrucción atraviesa los tres planos principales sin ser paralela a ninguno. ¿Cómo se clasifica?|Oblicua|Coronal|Axial|Sagital|Un corte oblicuo forma ángulos distintos a los de los planos de referencia.
108|Desde el hombro hacia la mano del mismo lado, ¿qué relación tiene el codo con la muñeca y con el hombro, respectivamente?|Proximal y distal|Distal y proximal|Proximal a ambos|Distal a ambos|La secuencia es hombro → codo → muñeca. El codo queda más cerca de la raíz que la muñeca y más lejos que el hombro.
108|¿Cómo se sitúa la nariz respecto de las orejas?|Medial|Lateral|Distal|Profunda|La nariz está más cerca del plano medio.
107|Respecto a la mano derecha, ¿cómo se clasifican el pie izquierdo y el hombro derecho, respectivamente?|Contralateral e ipsilateral|Ipsilateral y contralateral|Ambos contralaterales|Ambos ipsilaterales|El pie izquierdo está en el lado opuesto y el hombro derecho comparte el lado de la mano de referencia.
108|¿Cómo se sitúa la piel respecto de la fascia profunda?|Superficial|Proximal|Caudal|Medial|La piel se encuentra más próxima a la superficie corporal.
108|Con la rodilla flexionada, ¿cómo se sitúa respecto de la cadera y del tobillo del mismo lado, en ese orden?|Distal y proximal|Proximal y distal|Distal a ambos|Proximal a ambos|La flexión no altera el orden cadera → rodilla → tobillo. Se compara la posición a lo largo del miembro, no la altura ni la distancia en línea recta.
110|¿Qué músculo separa las cavidades torácica y abdominal?|Diafragma|Intercostal externo|Recto abdominal|Psoas mayor|El diafragma forma el suelo torácico y el techo abdominal.
110|¿En qué compartimento torácico se encuentra el corazón dentro de su saco?|Mediastino medio|Cavidad pleural derecha|Mediastino posterior|Cavidad pleural izquierda|El pericardio y su contenido ocupan el mediastino medio.
110|¿Qué serosa recubre directamente la superficie pulmonar?|Pleura visceral|Pleura parietal|Pericardio seroso|Peritoneo visceral|La hoja visceral está adherida al pulmón.
110|¿Qué espacio óseo aloja la médula espinal?|Conducto vertebral|Cavidad pleural|Cavidad peritoneal|Mediastino posterior|La sucesión de los forámenes vertebrales configura el conducto.
110|¿Qué órgano es principalmente retroperitoneal?|Riñón|Estómago|Bazo|Yeyuno|El riñón se sitúa detrás del peritoneo parietal posterior.
403|Una sola capa de células aplanadas permite difusión rápida en los alvéolos. ¿Qué epitelio predomina por superficie?|Plano simple|Cúbico estratificado|Cilíndrico simple|Urotelio|Los neumocitos tipo I ofrecen una barrera muy delgada.
403|¿Qué rasgo distingue el epitelio seudoestratificado del estratificado?|Todas sus células contactan la lámina basal|Todas alcanzan la luz|Carece de membrana basal|Tiene capilares entre células|La posición variable de los núcleos simula varias capas.
403|Un túbulo renal muestra células tan altas como anchas en una sola hilera. ¿Qué epitelio presenta?|Cúbico simple|Plano estratificado|Cilíndrico simple|Cúbico estratificado|La altura y la anchura son similares y existe una sola capa.
403|¿Cómo se clasifica un epitelio de varias capas con células superficiales planas nucleadas y sin estrato córneo?|Plano estratificado no queratinizado|Plano simple|Cúbico simple|Cilíndrico ciliado|La clasificación usa la forma de las células más superficiales.
403|¿Qué especialización apical aumenta la superficie de absorción intestinal?|Microvellosidades|Cilios móviles|Desmosomas|Hemidesmosomas|Las microvellosidades contienen haces de actina y amplían la superficie luminal.
409|Los grandes espacios claros de la preparación corresponden principalmente a material extraído durante el procesamiento. ¿Cuál?|Lípidos neutros|Glucógeno nuclear|Colágeno tipo I|Sales cálcicas|La gota lipídica se disuelve durante la preparación rutinaria en parafina.
409|¿Dónde se sitúa habitualmente el núcleo de la célula unilocular de la imagen?|En la periferia|En el centro de la gota|Fuera de la membrana celular|En una laguna cartilaginosa|La gota desplaza el citoplasma y el núcleo hacia el borde.
411|¿Qué disposición de fibras caracteriza a un tendón sometido a tracción longitudinal?|Haces paralelos|Haces entrecruzados al azar|Red de reticulina exclusivamente|Anillos concéntricos mineralizados|El conjuntivo denso regular resiste la carga predominante en un eje.
411|¿En qué lugar se espera el patrón de haces entrecruzados de la fila inferior?|Dermis reticular|Tendón calcáneo|Epitelio corneal|Médula ósea roja|El conjuntivo denso irregular soporta fuerzas multidireccionales.
411|¿Qué célula sintetiza gran parte del colágeno de estos tejidos conjuntivos?|Fibroblasto|Mastocito|Plasmocito|Macrófago|El fibroblasto produce fibras y componentes de la sustancia fundamental.
412|¿Qué tipo de cartílago recubre normalmente los extremos óseos en la rodilla?|Hialino|Elástico|Fibrocartílago|Conjuntivo denso irregular|El cartílago articular hialino reduce la fricción y distribuye carga.
412|¿Qué variante presenta condrocitos entre haces gruesos de colágeno tipo I en el disco intervertebral?|Fibrocartílago|Cartílago elástico|Cartílago hialino|Hueso compacto|El anillo fibroso resiste tensión y compresión.
412|¿Qué tejido brinda soporte flexible al pabellón auricular?|Cartílago elástico|Tejido óseo laminar|Fibrocartílago|Cartílago hialino|Su red de fibras elásticas permite recuperar la forma.
424|¿Qué elementos son más abundantes en el frotis y carecen de núcleo en el adulto humano?|Eritrocitos|Linfocitos|Monocitos|Neutrófilos|Los eritrocitos maduros transportan hemoglobina y presentan palidez central.
424|¿Qué elementos pequeños y anucleados proceden de megacariocitos?|Plaquetas|Reticulocitos|Granulocitos|Linfocitos|Las plaquetas son fragmentos citoplasmáticos que participan en la hemostasia.
414|La fila superior muestra fibras largas con estriaciones y numerosos núcleos periféricos. ¿Qué tejido es?|Músculo esquelético|Músculo cardíaco|Músculo liso|Conjuntivo denso regular|La fusión de mioblastos produce fibras multinucleadas.
414|En la fila central se distinguen células fusiformes sin estriaciones. ¿Dónde se encuentran habitualmente?|Pared intestinal|Miocardio|Bíceps braquial|Lengua intrínseca|Las capas de músculo liso participan en el peristaltismo.
414|¿Qué especialización conecta cardiomiocitos en la fila inferior?|Discos intercalares|Bandas de mielina|Uniones neuromusculares motoras somáticas|Lagunas osteocíticas|Los discos aportan acoplamiento mecánico y eléctrico.
414|¿Qué organización explica las estriaciones de las fibras superior e inferior?|Sarcómeros alineados|Filamentos intermedios aislados|Fibras de reticulina|Cuerpos densos dispersos|La repetición ordenada de actina y miosina produce bandas.
414|¿Qué mecanismo regula principalmente la contracción del músculo de la fila central?|Calcio y calmodulina|Calcio y troponina C|Acetilcolina y placa motora somática|Despolarización de túbulos T con tríadas|La calmodulina activa la cinasa de cadenas ligeras de miosina en músculo liso.
415|¿Qué prolongaciones ramificadas reciben gran parte de las señales sinápticas?|Dendritas|Nódulos de Ranvier|Vainas de mielina|Terminales eferentes|La arborización dendrítica amplía la superficie receptora.
415|¿Qué estructura conduce el potencial de acción hacia las terminaciones presinápticas?|Axón|Nucléolo|Sustancia de Nissl|Dendrita apical|El impulso se propaga por la membrana axonal.
416|¿Qué célula forma segmentos de mielina alrededor de varios axones del sistema nervioso central?|Oligodendrocito|Célula de Schwann|Microglía|Ependimocito|Un oligodendrocito puede mielinizar varios internodos centrales.
416|¿Qué población glial actúa como componente inmunitario residente del parénquima cerebral?|Microglía|Astrocitos fibrosos|Células satélite ganglionares|Oligodendrocitos|La microglía vigila el tejido y fagocita restos celulares.
415|En el soma neuronal, ¿qué explica la basofilia de los cuerpos de Nissl?|Retículo endoplasmático rugoso y ribosomas|Vesículas de mielina|Lípidos de reserva|Neurofilamentos aislados|El ARN ribosómico se tiñe con colorantes básicos.`.split('\n').map((line,i)=>{
 const [plate,stem,key,a,b,c,why]=line.split('|'),m=i<25?0:8,unit=(m?histTitles:introTitles)[Math.floor(i/5)%5]
 const q=['Test ilustrado',modules[m][0],stem,[key,a,b,c],why,{plate},i%5<2?1:2,null,unit,'OpenStax · Anatomy and Physiology 2e · '+(m?'cap. 4':'cap. 1')]
 q.moduleId=m
 bank.push(q);moduleBank[m].push(q);return q
})
function textbook(q){
 const p=q[5].plate,side=['sup','pro'].includes(p)
 const figure=side?'<svg viewBox="0 0 340 115"><rect x="10" y="90" width="320" height="7" rx="3" fill="#347787"/><svg x="20" y="5" width="300" height="85" viewBox="0 0 300 85"><image href="plates/108.jpg" width="300" height="300" preserveAspectRatio="none" transform="'+(p==='sup'?'translate(0 113) rotate(-90)':'translate(300 -26) rotate(90)')+'"/></svg></svg>':'<img src="plates/'+p+'.jpg" alt="Lámina de '+esc(q[8])+'">'
 return btn(figure,'enlargePlate('+bank.indexOf(q)+')','bookfigure')+'<small>OpenStax · Toca la lámina para ampliarla</small>'
}
function enlargePlate(i){popup(bank[i][8],'<div class="magnify">'+textbook(bank[i])+'</div>')}
const route=[0,8,1,2,3,4,5,6,7]
const routeKeys=m=>[...(m===0?introTitles.map((_,i)=>'intro-'+i):[]),...Array.from({length:m===8?5:25},(_,i)=>(m===7?'7-c25-':m+'-')+i),...extensions[m].map((_,i)=>m+'-ext-'+i)]
const completed=m=>routeKeys(m).filter(id=>u.done.includes(id)).length
const reviewRoute=()=>typeof alias!=="undefined"&&alias==="fr.castro"&&premium()
const openModule=m=>reviewRoute()||m===0||completed(m)>0||routeKeys(route[route.indexOf(m)-1]).slice(0,5).every(id=>u.done.includes(id))
const pendingId=m=>routeKeys(m).find(id=>!u.done.includes(id))
const allowed=(m,id)=>openModule(m)&&(reviewRoute()||u.done.includes(id)||pendingId(m)===id)
function titleOf(id){
 const [m,k,j]=id.split('-')
 if(k==='c25')return clinical25[j][0]
 if(k==='ext')return extensions[m][j]
 return m==='intro'?introTitles[k]:modules[m][3].split('|')[k%5]
}
function pathLesson(m,id){
 if(!allowed(m,id))return toast('Aprueba la lección anterior para desbloquear esta etapa.')
 if(m===7)return lesson(7,Number(id.split('-')[2]))
 if(id.includes('-ext-')){
  const title=titleOf(id)
  const rows=applied.filter(q=>q.moduleId===m&&q[8]===title)
  return start(title,shuffle(rows).map(q=>qTask(q)),{m,lessonId:id})
 }
 const k=Number(id.split('-')[1])
 if(m!==8&&!id.startsWith('intro-'))return lesson(m,k)
 const offset=(m===8?25:0)+5*k
 start(titleOf(id),[...illustrated.slice(offset,offset+5),bank[foundationIds25[offset/5]]].map(q=>qTask(q)),{lessonId:id,m})
}
function nextModule(){
 const m=u.lastModule??0
 if(openModule(m)&&pendingId(m))return m
 return route.find(i=>openModule(i)&&pendingId(i))??0
}
function pathButton(m,id,label,cls='primary wide'){
 return btn(label,'pathLesson('+m+',"'+id+'")',cls)
}
function moduleView(m){
 const title=modules[m][0],pending=pendingId(m),keys=routeKeys(m)
 if(!openModule(m))return toast('Completa las primeras cinco lecciones de '+modules[route[route.indexOf(m)-1]][0]+'.')
 const groups=m===7?caseLevels25:m===8?['Microscopía']:m===0?['Guía ilustrada',...levels]:[...levels]
 for(let i=0;i<extensions[m].length;i+=5)groups.push('Aplicación regional · '+(i/5+1))
 page(title,`<div class="spread"><span class="tag">${completed(m)}/${keys.length} lecciones</span>${btn(icon('download')+' Guardar','downloadModule('+m+')','soft')}</div>
 <progress max="${keys.length}" value="${completed(m)}"></progress>${m===7?'<p>25 seminarios · 10 casos documentados por sesión. Resuelve los diez sin límite de errores. Aprobación con 8 aciertos.</p><small>Casos adaptados de MedPix 2.0. Tras responder puedes consultar el identificador de la fuente. Las hipótesis son ejercicios de razonamiento anatómico.</small>':'<p>Aprueba con 60 % y al menos un corazón.</p>'}
 ${reviewRoute()?'<p>Revisión habilitada para todas las lecciones.</p>':''}
 ${m===0?`<details class="card"><summary>Planos y direcciones anatómicas</summary>
 <img src="plates/109.jpg" alt="Planos de referencia del cuerpo" style="width:100%;max-height:310px;object-fit:contain">
 <p>En posición anatómica, el cuerpo está erguido, con la mirada y las palmas orientadas anteriormente. Derecha e izquierda corresponden al paciente, incluso en decúbito.</p>
 <p><b>Sagital</b> separa porciones derecha e izquierda. El mediano pasa por la línea media. Un parasagital es paralelo a él y está desplazado lateralmente.</p>
 <p><b>Frontal o coronal</b> separa anterior de posterior. <b>Transversal o axial</b> separa superior de inferior en el tronco. Un corte oblicuo está inclinado respecto de los planos principales.</p>
 <p><b>Medial y lateral</b> indican proximidad y lejanía del plano mediano. El esternón es medial respecto del hombro. En el tronco, craneal apunta hacia la cabeza y caudal hacia el cóccix.</p>
 <p><b>Superficial y profundo</b> se refieren a la distancia desde la superficie corporal. La piel es superficial a la fascia profunda. <b>Proximal y distal</b> se refieren al origen o unión del miembro. El codo es distal al hombro y proximal a la muñeca. Flexionar el miembro o cambiar el decúbito no altera este orden. El radio y la ulna están en el mismo segmento y se comparan por lateralidad, no como huesos sucesivos.</p></details>`:''}
 ${pending?pathButton(m,pending,'Continuar · '+titleOf(pending)):'<p>✓ Módulo completado</p>'}
 ${groups.map((lv,l)=>'<details '+(Math.floor(keys.indexOf(pending)/5)===l?'open':'')+'><summary>'+(l+1)+' · '+lv+'</summary><div class="list">'+keys.slice(l*5,l*5+5).map(id=>allowed(m,id)?pathButton(m,id,icon(u.done.includes(id)?'circle-check':'play')+titleOf(id),'option'):'<button class="option" disabled>'+icon('lock')+titleOf(id)+'</button>').join('')+'</div></details>').join('')}
 ${labs.map(([mid,name],i)=>mid===m?row('Taller 3D · '+name,'labStart('+i+')','box'):'').join('')}
 ${btn('Test del módulo · '+moduleBank[m].length,'library('+m+')','primary wide')}`,'home()',0)
}
const eyeClues=[
 [6,'¿Qué superficie transparente aporta la mayor parte del poder refractivo del ojo en aire?','La interfaz entre el aire y la película lagrimal sobre la córnea explica gran parte de la refracción.',14,13,22],
 [13,'¿Qué diafragma pigmentado modifica el diámetro pupilar?','El esfínter y el dilatador de la pupila forman parte del iris.',14,6,8],
 [14,'¿Qué estructura biconvexa pierde transparencia en una catarata?','La opacidad del cristalino reduce el paso de luz hacia la retina.',6,18,15],
 [18,'¿Qué capa contiene los conos y bastones?','La retina neural inicia la transducción de la luz.',12,22,13],
 [22,'¿Dónde se insertan los tendones de los músculos rectos del globo ocular?','La esclera constituye la cubierta fibrosa resistente posterior al limbo.',6,12,18],
 [19,'¿En qué depresión de la mácula alcanza su máximo la agudeza visual?','La fóvea concentra conos y desplaza las capas internas hacia la periferia.',21,3,11],
 [21,'¿Qué zona explica el punto ciego fisiológico?','En el disco óptico convergen los axones ganglionares y faltan fotorreceptores.',19,20,3],
 [12,'¿Qué capa vascular situada entre la retina y la esclera nutre la retina externa?','La coriocapilar aporta oxígeno y nutrientes a los fotorreceptores.',13,2,7],
 [16,'¿Qué fibras transmiten tensión desde el cuerpo ciliar a la cápsula del cristalino?','La relajación de estas fibras permite que el cristalino adopte una forma más convexa.',9,17,11],
 [11,'¿Qué conducto recoge el humor acuoso tras atravesar la malla trabecular?','El canal de Schlemm drena hacia conductos colectores y venas epiesclerales.',7,2,3],
 [24,'Una lesión del VI par impide abducir el ojo izquierdo. ¿Qué músculo pierde su inervación?','El nervio abducens inerva el recto lateral.',29,23,27],
 [23,'¿Qué músculo inerva el nervio troclear?','El IV par activa el oblicuo superior, depresor del ojo en aducción.',25,26,27],
 [25,'¿Qué músculo eleva especialmente el globo ocular cuando está en aducción?','El oblicuo inferior recibe fibras del oculomotor y también produce extorsión.',23,26,29],
 [29,'¿Qué músculo produce aducción pura en la posición primaria?','El recto medial gira el polo anterior hacia la nariz.',24,27,23],
 [28,'Una lesión del III par provoca ptosis marcada. ¿Qué músculo estriado está paralizado?','El elevador del párpado superior recibe la rama superior del oculomotor.',27,26,24]
]
for(const [key,stem,why,...other] of eyeClues){
 const ids=[key,...other].map(i=>organGroups[0].ids[i])
 concepts[ids[0]].d=why
 const q=['Taller 3D','Neuroanatomía',stem,ids.map(i=>concepts[i].n),why,null,3,null,'Ojo y órbita','Human Reference Atlas · Ojo izquierdo · OpenStax A&P 2e, cap. 14']
 q.context=ids;q.target=ids[0];q.moduleId=4;bank.push(q);moduleBank[4].push(q)
}
function eyeTest(){selectLength('Ojo y órbita',moduleBank[4].filter(q=>q[8]==='Ojo y órbita'))}
