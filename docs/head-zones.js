// Append after regional.js so saved study IDs remain stable.
const auricularRelief=[],earNerves=[]
for(const [source,g,en,n,d,meshes] of head14){
 const s=source==='Visceral'?'dig':'hearing'
 const c=ANAT_DATA.concepts.length
 extraIds[en]=c
 ANAT_DATA.concepts.push({s,g,n,d,regional:true,f:[['Modelo','Z-Anatomy · '+en]]})
 const col=source==='Nervous'?'#efce70':source==='Visceral'?'#c67176':['#db977b','#eaba91','#cc8467'][c%3]
 for(const [id,sd] of meshes)ANAT_DATA.parts.push({id,c,sd,en,col})
 if(source==='Regions')auricularRelief.push(c)
 if(source==='Nervous')earNerves.push(c)
}
systemFiles.hearing.push('HeadRegions','HeadNervous')
systemFiles.dig.push('HeadVisceral')
const auditoryChain=[1351,1352,1353,1354,1355,1356,1357,...earNerves]
for(const [side,label] of [['D','derecho'],['I','izquierdo']]){
 zoneSets.push({s:'hearing',side,name:'Oído '+label+' · medio e interno',ids:auditoryChain})
 zoneSets.push({s:'hearing',side,name:'Pabellón auricular '+label,ids:auricularRelief})
}
zoneSets.push({s:'hearing',name:'Inervación del oído',ids:earNerves})
zoneSets.push({s:'dig',name:'Paladar duro y blando',files:['dig','esq'],inferior:true,ids:[288,338,extraIds['Soft palate'],1030]})
zoneSets.push({s:'dig',name:'Cavidad oral y glándulas salivales',ids:[177,178,1024,1025,1026,1027,1028,1029,1030,extraIds['Soft palate']]})

const ocularMotors=[]
for(const [key,note] of [
 [291,'Eleva, aduce y produce intorsión. Inervación por el nervio oculomotor (III).'],
 [110,'Deprime, aduce y produce extorsión. Inervación por el nervio oculomotor (III).'],
 [132,'Abduce el globo ocular. Inervación por el nervio abducens (VI).'],
 [161,'Aduce el globo ocular. Inervación por el nervio oculomotor (III).'],
 [289,'Produce intorsión, depresión y abducción. El tendón se refleja en la tróclea. Nervio troclear (IV).'],
 [108,'Produce extorsión, elevación y abducción. Inervación por el nervio oculomotor (III).'],
 [138,'Eleva el párpado superior. El nervio oculomotor (III) inerva su componente estriado.'],
 [329,'Polea fibrocartilaginosa que cambia la dirección del tendón del músculo oblicuo superior.']
]){
 const c=ANAT_DATA.concepts.length
 const source=ANAT_DATA.parts.find(p=>p.id==='MYO'+key+'D')
 const orig=ANAT_DATA.concepts[source.c]
 ANAT_DATA.concepts.push({...orig,s:'vision',g:'Motilidad ocular',d:note,f:[['Modelo','Z-Anatomy · órbita']]})
 for(const sd of ['D','I'])ANAT_DATA.parts.push({id:'Orbit'+key+sd,c,sd,en:source.en,col:key===329?'#a0cad3':'#ae4542'})
 ocularMotors.push(c)
}
systemFiles.vision.push('Orbit')
for(const [side,label] of [['D','derecha'],['I','izquierda']]){
 zoneSets.push({s:'vision',side,name:'Órbita '+label+' · músculos y nervio óptico',ids:[extraIds.Sclera,extraIds.Cornea,extraIds.Iris,333,...ocularMotors]})
}
const mammaryIds=[]
for(const [key,n,col,d] of [
 ['Areola','Areola mamaria','#a56251','Piel pigmentada que rodea la papila mamaria. Contiene glándulas areolares.'],
 ['Papilla','Papila mamaria (pezón)','#935348','Prominencia cutánea donde se abren los conductos lactíferos. Su músculo liso responde a estímulos táctiles.'],
 ['Lobules','Lobulillos de la glándula mamaria','#df9989','Las unidades secretoras se agrupan en lobulillos y drenan hacia conductos. El número y la distribución se muestran de forma esquemática.'],
 ['Ducts','Conductos lactíferos','#eac58e','Reciben secreción de los lobulillos y convergen hacia la papila mamaria. El trayecto mostrado es esquemático.'],
 ['PubisF','Vello púbico femenino','#664539','Región pilosa del monte del pubis. La distribución y la densidad varían entre personas.']
]){
 const c=ANAT_DATA.concepts.length
 ANAT_DATA.concepts.push({s:'teg',g:'Visible Human Female · superficie y mama',n,d,f:[['Representación','Esquema de referencia sobre la superficie HRA. No es una segmentación clínica.']]})
 for(const sd of key==='PubisF'?['']:['D','I'])ANAT_DATA.parts.push({id:key+sd,c,sd,en:n,col})
 mammaryIds.push(c)
}
const skinAppendages=[431,432,444,mammaryIds[0],mammaryIds[1],mammaryIds[4]]
const mammaryZone=zoneSets.length
zoneSets.push({s:'teg',female:true,name:'Mama y plano pectoral',files:['teg','mus'],ids:[...mammaryIds.slice(0,4),68,467,18,348]})
