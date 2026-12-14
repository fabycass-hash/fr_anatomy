const {concepts,systems,parts}=ANAT_DATA
const modules=[
 ['Fundamentos','person-standing','esq','Posición anatómica|Superior e inferior|Línea media|Proximal y distal|Cavidades',[[194,129,46,286],[286,46,188,515],[46,66,194,531],[194,387,129,515],[61,551,265,545]]],
 ['Osteología','bone','esq','Cráneo|Columna|Caja torácica|Miembro superior|Miembro inferior',[[170,286,345,324],[44,148,142,400],[287,46,147,529],[194,387,531,66,406],[129,515,130,346,56]]],
 ['Miología','dumbbell','mus','Expresión y masticación|Hombro|Brazo|Tronco|Extremidad inferior',[[479,555,326,85],[25,67,458,91],[267,449,257,269],[467,68,521,376],[401,181,456,516]]],
 ['Artrología','link','esq','Hombro|Codo|Columna lumbar|Cadera|Rodilla',[[406,194,66],[194,531,387],[136,229,400,162,234],[188,129,400],[129,346,515,130]]],
 ['Neuroanatomía','brain','ner','Sistema límbico|Diencéfalo|Ventrículos|Ganglios basales|Encéfalo',[[31,189,159],[196,501,186],[62,168,64,60],[58,180,36],[61,78,325,196]]],
 ['Angiología','heart-pulse','car','Grandes vasos|Arco aórtico|Coronarias|Abdomen|Venas centrales',[[551,41,209,486],[41,48,72,42],[14,15,0,1],[59,73,2,74],[486,209,219,49]]],
 ['Esplacnología','activity','dig','Vía aérea|Pulmón|Tubo digestivo|Hígado y páncreas|Vía urinaria',[[518,53,514],[3,4,6,16,17],[110,470,103,70],[265,173,341,103],[249,543,545,544]]],
 ['Anatomía clínica','stethoscope','res','Trauma óseo|Lesiones musculares|Neurología|Dolor abdominal|Urgencias torácicas',[[194,129,66,387],[267,25,456,516],[61,189,78,501],[40,173,470,341],[551,518,53,41]]]
]
const levels=['Reconocer','Nombrar','Relacionar','Clínica','Maestro']
const orders=[
 ['De superior a inferior','Mandíbula','Clavícula','Patela','Calcáneo'],
 ['Del hombro a los dedos','Húmero','Radio','Carpo','Metacarpo','Falanges'],
 ['De proximal a distal en el complejo del tríceps sural','Cóndilo femoral','Gastrocnemio','Tendón calcáneo','Calcáneo'],
 ['Desde la pelvis hasta el tobillo por el eje medial','Cadera','Fémur','Rodilla','Tibia','Articulación talocrural'],
 ['Circulación del líquido cefalorraquídeo','Ventrículo lateral','Foramen interventricular','Tercer ventrículo','Acueducto cerebral','Cuarto ventrículo'],
 ['Trayecto arterial hacia la mano izquierda por el lado del pulgar','Arco aórtico','Subclavia izquierda','Axilar','Braquial','Radial'],
 ['Recorrido de la orina','Pelvis renal','Uréter','Vejiga','Uretra'],
 ['Trayecto de un émbolo venoso desde la pierna','Vena cava inferior','Atrio derecho','Ventrículo derecho','Tronco pulmonar']
]
const cases=[
 [194,'Un corte divide el brazo en porciones proximal y distal. ¿Qué plano es?','Transversal','Sagital','Coronal','El corte es perpendicular al eje largo del brazo.'],
 [194,'Tras fractura del cuello quirúrgico cuesta abducir el brazo y hay hipoestesia lateral del hombro. ¿Qué nervio se lesionó?','Axilar','Radial','Mediano','El axilar rodea el cuello quirúrgico e inerva el deltoides.'],
 [267,'Un paciente pierde fuerza para girar la palma hacia arriba con el codo flexionado tras rotura distal del bíceps. ¿Qué acción está afectada?','Supinación','Pronación','Extensión de muñeca','El bíceps tira de la tuberosidad radial.'],
 [515,'Futbolista con giro brusco, derrame rápido y traslación anterior excesiva de la tibia. ¿Qué ligamento se sospecha?','Cruzado anterior','Cruzado posterior','Colateral fibular','El cruzado anterior limita el desplazamiento anterior de la tibia respecto al fémur.'],
 [61,'Hay marcha de base amplia y dismetría sin pérdida de fuerza. ¿Qué estructura explica mejor los hallazgos?','Cerebelo','Hipocampo','Hipotálamo','El cerebelo coordina precisión y equilibrio.'],
 [0,'Un infarto afecta la pared anterior del ventrículo izquierdo y el tabique anterior. ¿Qué arteria es la más probable?','Interventricular anterior','Circunfleja','Marginal derecha','Su territorio incluye los dos tercios anteriores del tabique.'],
 [543,'Dolor en flanco irradiado a la ingle y dilatación de la pelvis renal. ¿Dónde puede estar el cálculo que obstruye la vía hacia la vejiga?','Uréter','Uretra','Conducto cístico','El uréter transporta orina desde la pelvis renal hasta la vejiga.'],
 [40,'Dolor periumbilical que migra a la fosa ilíaca derecha con irritación peritoneal. ¿Qué órgano es el origen más probable?','Apéndice vermiforme','Estómago','Bazo','La irritación peritoneal parietal localiza el dolor en la fosa ilíaca derecha.']
]
const joints=[
 ['¿Qué estructura limita la traslación posterior de la tibia?','Ligamento cruzado posterior','Ligamento cruzado anterior','Ligamento colateral tibial','Ligamento patelar'],
 ['¿Qué estructura amplía la cavidad glenoidea?','Rodete glenoideo','Disco articular acromioclavicular','Ligamento anular','Menisco medial'],
 ['¿Qué ligamento rodea la cabeza del radio?','Anular del radio','Colateral ulnar','Coracohumeral','Interespinoso'],
 ['¿Qué articulación permite rotar el atlas sobre el diente del axis?','Atlantoaxial media','Atlantooccipital','Cigapofisaria C3–C4','Uncovertebral C4–C5'],
 ['¿Qué ligamento anterior de la cadera resiste la hiperextensión y tiene forma de Y?','Iliofemoral','Isquiofemoral','Ligamento de la cabeza femoral','Transverso del acetábulo'],
 ['¿Qué componente ocupa el centro del disco intervertebral?','Núcleo pulposo','Anillo fibroso','Ligamento amarillo','Cartílago costal'],
 ['¿Qué articulación sinovial permite el movimiento del hombro en tres ejes?','Glenohumeral','Humeroulnar','Radioulnar proximal','Interfalángica proximal'],
 ['En la rodilla, ¿qué menisco se adhiere al ligamento colateral tibial?','Medial','Lateral','Ambos','Ninguno']
]
const migrated=bank.length
for(const [stem,...opts] of joints)bank.push(['Artrología','Articulaciones',stem,opts,'Repasa la relación entre forma y estabilidad articular.','',1,null,'Articulaciones','OpenStax · Anatomy and Physiology 2e · cap. 9'])
const classify=q=>{
 if(q[8]==="Corte histológico")return 8
 if(q.moduleId!=null)return q.moduleId
 const topic=q[11]||q[8]||q[1]
 if(q[0]==='Artrología')return 3
 if(q[0]==='Anatomía patológica'||q[5]?.kind==='TAC'||q[5]?.kind==='Radiografía'||q[7]?.startsWith('case'))return 7
 if(['Anatomía','Yincana'].includes(q[0])||/nervio|nervioso/i.test(topic))return 4
 if(/muscular/i.test(topic))return 2
 if(/óseo|huesos/i.test(topic))return 1
 if(/sangre|cardiovascular|linfático/.test(topic.toLowerCase()))return 5
 if(/terminología|fundamentos/i.test(topic)||q[0].startsWith('Anatomía top'))return 0
 return 6
}
const moduleBank=Array.from({length:9},(_,i)=>bank.filter(q=>classify(q)===i))
const latin={194:'Humerus',387:'Radius',531:'Ulna',129:'Femur',66:'Clavicula',46:'Corpus sterni',61:'Cerebellum',515:'Tibia',130:'Fibula',346:'Patella',249:'Ren',551:'Cor',265:'Hepar',545:'Vesica urinaria',470:'Gaster',267:'Musculus biceps brachii, caput longum',449:'Musculus biceps brachii, caput breve',41:'Arcus aortae',406:'Scapula',188:'Os coxae',286:'Mandibula',345:'Os parietale',400:'Os sacrum',518:'Trachea',456:'Musculus soleus',401:'Musculus sartorius',78:'Corpus callosum',170:'Os frontale',44:'Atlas',501:'Thalamus',196:'Hypothalamus'}
