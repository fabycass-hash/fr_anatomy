const applied=[]
function addSeries(m,title,ids,stems){
 if(ids.length!==stems.length||ids.some(i=>!concepts[i]))throw Error(title)
 for(let i=0;i<ids.length;i++){
  const id=ids[i],c=concepts[id]
  const candidates=[id,...ids.filter(x=>x!==id)].slice(0,4)
  const q=['Anatomía aplicada',modules[m][0],stems[i],candidates.map(j=>concepts[j].n),c.d,null,3,null,title,c.organ!=null?'HuBMAP · '+c.g:'Z-Anatomy · '+c.g]
  Object.assign(q,{moduleId:m,context:ids,target:id})
  bank.push(q);moduleBank[m].push(q);applied.push(q)
 }
}
const byName=names=>names.map(n=>regionIds[n])
addSeries(5,'Arcos arteriales de la mano',[609,regionIds['Deep palmar arch'],611,regionIds['Palmar metacarpal arteries']],[
 'Una herida atraviesa la aponeurosis palmar y alcanza el arco de predominio cubital. ¿Qué vaso está lesionado?',
 'En la palma, ¿qué arco recibe su mayor aporte de la radial y se relaciona con las bases metacarpianas?',
 '¿Qué vasos del arco superficial se bifurcan en arterias para las caras contiguas de dos dedos?',
 '¿Qué vasos avanzan sobre los interóseos desde el arco profundo y se comunican con las digitales comunes?'])
addSeries(5,'Arcos del pie',[600,...byName(['Deep plantar artery','Plantar arch','Plantar metatarsal arteries'])],[
 'Al palpar lateralmente al tendón del extensor largo del hallux en el dorso, ¿qué arteria examinas?',
 '¿Qué rama del dorso atraviesa el primer espacio intermetatarsiano para entrar en la planta?',
 '¿Qué estructura une el aporte de la plantar lateral y la rama profunda de la arteria dorsal del pie?',
 '¿Qué ramas del arco profundo recorren los espacios entre metatarsianos antes de las bifurcaciones digitales?'])
addSeries(5,'Drenaje de cabeza y cuello',byName(['External jugular vein','Retromandibular vein','Angular vein','Superior ophthalmic vein']),[
 '¿Qué vena cruza superficialmente el esternocleidomastoideo hacia la subclavia?',
 '¿Qué vena resulta de la unión de la temporal superficial y la maxilar dentro de la parótida?',
 '¿Qué vena del canto medial comunica la facial con el sistema venoso orbitario?',
 '¿Qué vena deja la órbita por la fisura orbitaria superior y termina en el seno cavernoso?'])
addSeries(5,'Drenaje axilar',byName(['Anterior axillary nodes','Posterior axillary nodes','Lateral axillary nodes','Apical axillary nodes']),[
 '¿Qué grupo recibe gran parte del drenaje mamario junto a los vasos torácicos laterales?',
 '¿Qué ganglios siguen los vasos subescapulares y reciben la pared posterior del tórax?',
 '¿Qué grupo, próximo a la vena axilar, recibe la mayoría de los colectores del miembro superior?',
 '¿De qué grupo superior proceden los eferentes que forman el tronco linfático subclavio?'])
addSeries(4,'Plexo braquial y hombro',byName(['Long thoracic nerve','Suprascapular nerve','Thoracodorsal nerve','Dorsal scapular nerve']),[
 'Tras cirugía axilar la escápula sobresale al empujar la pared por parálisis del serrato anterior. ¿Qué nervio se lesionó?',
 'Una compresión en la incisura de la escápula debilita el supraespinoso y el infraespinoso. ¿Qué nervio cruza esa incisura?',
 'Al movilizar un colgajo de dorsal ancho, ¿qué nervio se identifica junto al pedículo vascular para conservar su inervación?',
 '¿Qué nervio habitualmente derivado de C5 llega a los romboides tras atravesar el escaleno medio?'])
addSeries(6,'Colon por segmentos',byName(['Ascending colon','Transverse colon','Descending colon','Sigmoid colon']),[
 '¿Qué segmento se extiende desde el ciego hasta la flexura hepática?',
 '¿Qué porción entre las dos flexuras recibe irrigación de territorios mesentéricos superior e inferior?',
 '¿Qué segmento situado a la izquierda se extiende desde la flexura esplénica hacia la fosa ilíaca?',
 'Un vólvulo afecta un segmento móvil que termina a la altura de S3. ¿Qué porción del colon es?'])
const specimenIds=(organ,...indices)=>indices.map(i=>organGroups[organ].ids[i])
addSeries(6,'Faringe',byName(['Nasopharynx','Oropharynx','Laryngopharynx','Epiglottis']),[
 '¿Dónde se abre el extremo faríngeo de la trompa auditiva?',
 '¿Qué segmento se comunica con la boca a través del istmo de las fauces?',
 'Un cuerpo extraño queda en un receso piriforme. ¿A qué región pertenece este receso?',
 '¿Qué estructura de cartílago elástico se sitúa detrás de la raíz de la lengua y protege la entrada laríngea?'])
addSeries(6,'Laringe',specimenIds(11,30,32,34,35),[
 '¿Qué cartílago par del lado izquierdo posee un proceso vocal y otro muscular?',
 '¿En qué cartílago se sitúa la prominencia laríngea anterior?',
 '¿Qué cartílago forma un anillo completo en la vía aérea por debajo del tiroides?',
 '¿Cuál de las piezas representadas constituye el soporte elástico de la epiglotis?'])
addSeries(6,'Trompa uterina izquierda',specimenIds(12,14,15,16,17),[
 '¿Cuál es el sitio tubárico habitual de la fecundación?',
 '¿Qué porción estrecha y muscular queda entre la ampolla y la pared uterina?',
 '¿Qué prolongaciones móviles ayudan a dirigir el ovocito hacia la abertura abdominal?',
 '¿Qué segmento en forma de embudo se abre hacia la cavidad peritoneal?'])
addSeries(6,'Sostén del ovario izquierdo',specimenIds(12,34,35,38,41),[
 '¿Qué pliegue conecta el ovario izquierdo con la pared pélvica lateral y contiene los vasos ováricos?',
 '¿Qué ligamento une el polo uterino del ovario izquierdo con el útero por debajo de la inserción de la trompa?',
 '¿Qué parte del ligamento ancho queda inmediatamente inferior a la trompa uterina izquierda?',
 '¿Qué pliegue corto fija el borde anterior del ovario izquierdo al ligamento ancho?'])
addSeries(6,'Hígado y ligamentos',specimenIds(4,21,23,24,25),[
 '¿Qué repliegue fija el hígado a la pared anterior y presenta un borde libre inferior?',
 '¿Qué vestigio separa el lóbulo caudado del izquierdo y corresponde al antiguo conducto venoso?',
 '¿Qué estructura fibrosa de la fisura umbilical procede de la vena umbilical izquierda?',
 '¿Qué porción del omento menor reúne el colédoco, la arteria hepática propia y la porta?'])
addSeries(6,'Endocrino',byName(['Adenohypophysis','Neurohypophysis','Superior parathyroid gland','Inferior parathyroid gland']),[
 '¿Qué porción glandular recibe factores liberadores por los vasos porta hipofisarios?',
 '¿Qué estructura libera a la circulación la vasopresina sintetizada en el hipotálamo?',
 '¿Qué glándula derivada de la cuarta bolsa faríngea suele quedar posterior a la tiroides en posición más constante?',
 '¿Qué glándula puede localizarse cerca del timo debido a su descenso embrionario conjunto?'])
