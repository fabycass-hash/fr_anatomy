// Stable concept IDs for quizzes and saved selections.
systemFiles.car.push('VascularRoutes')
systemFiles.ner.push('Plexus')
const divisions=[]
for(const [level,label] of ['superior','medio','inferior'].entries()){
 for(const direction of ['Anterior','Posterior']){
  const c=ANAT_DATA.concepts.length
  divisions.push(c)
  const anterior=direction==='Anterior'
  const target=anterior?(level===2?'medial':'lateral'):'posterior'
  ANAT_DATA.concepts.push({s:'ner',g:'Plexo braquial',n:'División '+direction.toLowerCase()+' del tronco '+label,d:'Pasa por detrás de la clavícula y contribuye al fascículo '+target+' del plexo braquial.',f:[['Modelo','Z-Anatomy · sistema nervioso']]})
  for(const sd of ['D','I']){
   const id=direction+level+sd
   ANAT_DATA.parts.push({id,c,en:routeSources[id][0],sd,col:'#ecc56e'})
  }
 }
}
const breastPlanes=[]
for(const [base,n,col,d] of [
 ['Superficial','Fascia superficial de la mama','#efcfbb','Plano conjuntivo superficial del tejido subcutáneo. Su espesor varía y emite tabiques hacia la dermis.'],
 ['Fat','Tejido adiposo mamario','#efbf69','Grasa subcutánea e interlobulillar que rodea el tejido glandular. Oculta esta capa para examinar los lobulillos.'],
 ['Loose','Tejido conjuntivo retromamario','#dbb49a','Plano de tejido laxo que permite el deslizamiento de la mama sobre la fascia pectoral.'],
 ['PectoralFascia','Fascia pectoral profunda','#cfc9b9','Reviste la cara anterior del pectoral mayor. Aquí se muestra la zona correspondiente al lecho mamario.']
]){
 const c=ANAT_DATA.concepts.length
 breastPlanes.push(c)
 ANAT_DATA.concepts.push({s:'teg',g:'Visible Human Female · mama',n,d,f:[['Alcance','Capa didáctica ajustada al relieve superficial. No representa espesores medidos.']]})
 for(const sd of ['D','I'])ANAT_DATA.parts.push({id:base+sd,c,sd,en:n,col})
}
zoneSets[mammaryZone].ids=[...mammaryIds.slice(0,2),...breastPlanes.slice(0,2),...mammaryIds.slice(2,4),...breastPlanes.slice(2),68,467,18,348]
zoneSets.push({s:'uri',files:['uri','rep'],female:true,name:'Pelvis femenina · vejiga, uretra y vagina',ids:[545,544,615,616,617,618]})
for(const [side,label] of [['D','derecho'],['I','izquierdo']]){
 const route=(s,name,ids)=>zoneSets.push({side,s,name:name+' · lado '+label,ids,route:true})
 route('car','Ángulo venoso y retorno del brazo',[581,579,475,219,49,486])
 route('car','Arterias del cuello y del brazo',[41,...(side==='D'?[48]:[]),72,474,578,580,582,584])
 route('ner','Plexo braquial y ramos terminales',[977,978,979,980,...divisions,981,558,559,560,561,562])
 route('car','Aorta y arterias del miembro inferior',[90,586,216,588,590,592,594,596])
 route('ner','Trayecto ciático y nervios de la pierna',[565,566,567,568,569,572,573])
}
// Endpoints sampled in the common Z-Anatomy frame (millimetres). These
// dashed study aids are deliberately separate from the anatomical meshes.
const studyLinks=[
 [divisions[5],981,[100.9,1344.9,79.9],[98.5,1341,70.2]],
 [981,562,[118.9,1321.5,70.8],[123.1,1322.9,76.3]],
 [565,567,[74,517.8,54.4],[74.4,517.5,55.8]]
]
function routeLinks(zoneIndex,ids){
 const z=zoneSets[zoneIndex]
 return z?.route&&z.s==='ner'?studyLinks.filter(([a,b])=>ids.includes(a)&&ids.includes(b)):[]
}

// Directed teaching relationships. No synthetic vessels between nodal groups.
for(const side of ['D','I']){
 const group=code=>ANAT_DATA.parts.find(p=>p.id.startsWith('ZA'+code+'_')&&p.sd===side).c
 for(const [region,chains] of [
  ['axilar', [['Desde el miembro superior',82,79,80,81],['Desde la pared anterior y la mama',77,80,81],['Desde la región escapular',78,80,81]]],
  ['inguinal', [['Desde la región poplítea',97,96,95],['Desde el territorio superficial medial',94,95]]]
 ]){
  const paths=chains.map(([title,...codes])=>[title,...codes.map(group)])
  zoneSets.push({s:'lin',name:'Drenaje '+region+' · lado '+(side==='D'?'derecho':'izquierdo'),side,route:true,paths,ids:[...new Set(paths.flatMap(path=>path.slice(1)))]})
 }
}
for(const z of zoneSets.filter(z=>z.route&&z.ids.includes(981))){
 z.paths=[
  ['Fascículo lateral · C5–C7',977,978,979,divisions[0],divisions[2],561,558],
  ['Fascículo medial · C8–T1',977,980,divisions[4],559,558],
  ['Fascículo posterior · C5–T1',977,978,979,980,divisions[1],divisions[3],divisions[5],981,562,560]
 ]
}
