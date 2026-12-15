// Append only, preserving the question bank's original concept IDs.
function specimenDescription(key,j,n,en) {
 const known=ANAT_DATA.concepts.find(c=>c.n===n&&c.regional)
 if(known)return known.d
 if(key==='Intestine_Large')return [
  'La flexura derecha conecta el colon ascendente y el transverso bajo el hígado.',
  'Suspendido del mesocolon transverso. Recibe ramas de las arterias cólicas media e izquierda.',
  'Asciende desde el ciego hasta la flexura derecha. Irrigación ileocólica y cólica derecha.',
  'Divertículo del ciego cuya base se localiza en la convergencia de las tenias. La arteria apendicular recorre el mesoapéndice.',
  'Desciende desde la flexura izquierda al borde de la pelvis. Recibe la cólica izquierda.',
  'Pliegues de la unión del íleon terminal con el ciego que limitan el reflujo hacia el intestino delgado.',
  'Fondo de saco inferior a la desembocadura ileal. Recibe ramas cecales de la arteria ileocólica.',
  'Continúa el sigmoide a nivel aproximado de S3 y termina en la unión anorrectal. El drenaje venoso comunica los sistemas porta y cava.',
  'Tramo móvil con mesocolon propio. Las ramas sigmoideas proceden de la mesentérica inferior.',
  'Flexura izquierda entre colon transverso y descendente. Zona de transición entre ambos territorios mesentéricos.'][j]
 if(key==='Lymph_Node')return [
  'Lleva linfa hacia la convexidad del ganglio y desemboca en el seno subcapsular.',
  'Tejido conjuntivo que rodea el ganglio y emite trabéculas hacia el interior.',
  'Acúmulos corticales de linfocitos B. Los secundarios presentan centro germinal.',
  'Recoge la linfa tras atravesar los senos medulares y sale por el hilio.',
  'Contiene cordones celulares y senos que conducen linfa hacia el hilio.',
  'Región rica en linfocitos T con vénulas de endotelio alto.',
  'Las ramas arteriales penetran por el hilio. Las vénulas de endotelio alto facilitan el paso de linfocitos desde la sangre.'][j]
 if(key==='Spinal_Cord')return 'Nivel de origen de las raíces del par espinal '+n.split(' ').pop()+'. La raíz posterior aporta aferencias sensitivas y la anterior conduce eferencias motoras. El nivel medular puede diferir del vertebral.'
 if(key==='Pelvis')return j===0?'Transmite el peso desde la columna lumbar a los dos iliones por las articulaciones sacroilíacas.':j===1?'Extremo caudal de la columna. Presta inserción a estructuras del suelo pélvico.':(en.includes('spongy')?'Trabéculas internas que distribuyen cargas. ':'Capa cortical resistente a flexión. ')+(en.includes('ilium')?'El ilion forma la parte superior del coxal.':en.includes('ischium')?'El isquion participa en la porción posteroinferior del acetábulo.':'El pubis forma el sector anterior del anillo pélvico.')
 const reference=[
 [/pulmonary_vein/,'Lleva sangre oxigenada del pulmón a la aurícula izquierda.'],
 [/pulmonary/,'Desde el ventrículo derecho, el tronco pulmonar se bifurca en las arterias pulmonares que llevan sangre hacia los pulmones.'],
 [/coronary_sinus/,'Recorre el surco auriculoventricular posterior y desemboca en la aurícula derecha.'],
 [/anterior_cardiac_vein/,'Drena directamente en la aurícula derecha desde la pared anterior del ventrículo derecho.'],
 [/cava/,'Retorna sangre de la circulación sistémica a la aurícula derecha.'],
 [/atr|cardiac_vein|marginal_vein|ventricle$/,'Drenaje miocárdico hacia el sistema del seno coronario y la aurícula derecha.'],
 [/posterior_descending/,'En este espécimen nace de la circunfleja. La dominancia coronaria varía entre individuos.'],
 [/anterior_descending/,'La interventricular anterior discurre junto a la vena cardíaca magna y da ramas diagonales y septales.'],
 [/circumflex|left_marginal/,'La circunfleja recorre el surco auriculoventricular izquierdo y da la marginal izquierda.'],
 [/right_coronary|right_marginal/,'La coronaria derecha recorre el surco auriculoventricular derecho y da la marginal derecha.'],
 [/left_coronary/,'Nace en el seno aórtico izquierdo y habitualmente se divide en circunfleja e interventricular anterior.'],
 [/aorta|aortic/,'La aorta sale del ventrículo izquierdo y se continúa con el arco y la aorta descendente.'],
 [/carotid|subclavian|brachiocephalic/,'Rama del arco aórtico. Sus tres ramas habituales son el tronco braquiocefálico, la carótida común izquierda y la subclavia izquierda.'],
 [/cystic_artery/,'Nace habitualmente de la hepática derecha y alcanza la vesícula en el triángulo hepatocístico.'],
 [/cystic_vein/,'Drena la vesícula hacia el sistema porta o directamente al hígado.'],
 [/splenic_vein/,'Se une con la mesentérica superior detrás del cuello pancreático para formar la porta.'],
 [/splenic_artery/,'Rama del tronco celíaco que recorre el borde superior del páncreas hacia el bazo.'],
 [/portal/,'La porta conduce sangre esplácnica al hígado y se divide en ramas derecha e izquierda.'],
 [/hepatic_vein/,'Recoge el flujo de las venas centrales y lo conduce a la vena cava inferior.'],
 [/hepatic/,'La hepática propia se divide en ramas derecha e izquierda que acompañan a ramas portales y conductos biliares.'],
 [/renal_artery/,'Rama de la aorta abdominal. Se divide cerca del hilio en ramas segmentarias de distribución terminal.'],
 [/renal_vein/,'Drena el riñón en la cava inferior. La vena renal izquierda pasa por delante de la aorta.'],
 [/retinal_artery/,'Rama de la oftálmica que penetra en el nervio óptico e irriga la retina interna.'],
 [/retinal_vein/,'Recoge sangre retiniana hacia la oftálmica superior o el seno cavernoso.'],
 [/ophthalmic_vein/,'Vía venosa de la órbita comunicada con el seno cavernoso.'],
 [/opthalmic_artery/,'Rama de la carótida interna que entra en la órbita por el conducto óptico.'],
 [/iliac|pudendal|sacral|inferior_rectal|middle_rectal/,'Drenaje sistémico de la pelvis hacia las venas ilíacas y la cava inferior.'],
 [/vein/,'Tributaria de la circulación portal. Las venas mesentéricas recogen sangre intestinal que llega a la porta.'],
 [/celiac/,'Rama anterior de la aorta que suele dividirse en gástrica izquierda, esplénica y hepática común.'],
 [/marginal/,'Cadena anastomótica a lo largo del borde mesentérico del colon que comunica ramas cólicas.'],
 [/left_colic|sigmoid|inferior_mesenteric|superior_rectal/,'Territorio mesentérico inferior. Incluye el colon distal, el sigmoide y la porción superior del recto.']
 ]
 return reference.find(([pattern])=>pattern.test(en))?.[1]||'Territorio mesentérico superior. Incluye íleon terminal, ciego, colon ascendente y porción proximal del transverso.'
}
for(const [key,target,items] of extraSpecimens){
 const organ=typeof target==='number'?target:organGroups.length
 if(organ===organGroups.length)organGroups.push({title:target,ids:[],layers:[]})
 const group=organGroups[organ]
 group.layers.push(key);organFiles.push(key)
 items.forEach(([en,n],j)=>{
  const c=ANAT_DATA.concepts.length
  const col=key.startsWith('Blood')?(/vein|ven[ae]_cava|sinus/.test(en)?'#4665ab':'#c33c45'):key==='Pelvis'?(en.includes('spongy')?'#dbaf83':'#f2e4cc'):['#d78d72','#e0b172','#a95b55','#b07692','#cf7562'][j%5]
  ANAT_DATA.concepts.push({s:key,g:group.title,n,d:specimenDescription(key,j,n,en),organ,f:[['Referencia','HuBMAP · Human Reference Atlas v1.2']]})
  ANAT_DATA.parts.push({id:key+':'+en,c,en,sd:'',col})
  group.ids.push(c)
 })
}
