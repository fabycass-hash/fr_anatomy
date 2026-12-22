// Additional meshes come after the previous specimens so old review IDs remain valid.
const visualSystem={k:'vision',n:'Sistema visual',c:'#47a3bc',layer:3,d:'Globo ocular y aparato lagrimal. Las vías ópticas se estudian en el sistema nervioso.'}
const auditorySystem={k:'hearing',n:'Sistema auditivo y vestibular',c:'#b48445',layer:3,d:'Oído externo, medio e interno. El vestíbulo participa en el equilibrio.'}
ANAT_DATA.systems.push(visualSystem,auditorySystem)
for(const [id,s] of [[104,auditorySystem],[128,visualSystem]]){
 Object.assign(ANAT_DATA.concepts[id],{s:s.k,g:s.n})
}
systemFiles.vision=['ner','ExtraNerv']
systemFiles.hearing=['ner','ExtraNerv','ExtraSkeletal']
systemFiles.car.push('ExtraCardio')
const extraIds={}
for(const [s,g,en,n,d,meshes] of branches){
 const c=ANAT_DATA.concepts.length
 extraIds[en]=c
 ANAT_DATA.concepts.push({s,n,g,d,regional:true,f:[['Modelo','Z-Anatomy · BodyParts3D']]})
 const col=s==='car'?/vein|sinus|venous/i.test(en)?'#385baf':'#bb3843':s==='hearing'?['#cf9e67','#f4ddbb','#dbb28b'][c%3]:['#5faab9','#db9377','#e6d6bd','#806452'][c%4]
 for(const [id,sd] of meshes)ANAT_DATA.parts.push({id,c,sd,en,col})
 let z=zoneSets.find(z=>z.name===g&&z.s===s)
 if(!z){z={s,name:g,ids:[]};zoneSets.push(z)}
 z.ids.push(c)
}
zoneSets[territoryIndex('Arterias encefálicas')].ids.push(...zoneSets[territoryIndex('Ramas corticales y profundas')].ids)
// Keep alternative geometries in regional dissections without overlapping two versions in the body.
const primaryVessels=new Map()
ANAT_DATA.concepts.forEach((c,i)=>{if(c.s==='car')primaryVessels.set(c.n,i)})
const muscleRegions=new Map()
ANAT_DATA.concepts.forEach((c,id)=>{
 if(c.s!=='mus')return
 const name=c.g.split(' (')[0]
 if(!muscleRegions.has(name))muscleRegions.set(name,[])
 muscleRegions.get(name).push(id)
})
for(const [name,ids] of muscleRegions)zoneSets.push({s:'mus',name,ids})

// Keep material families consistent across independent source models.
for(const part of ANAT_DATA.parts){
 const c=ANAT_DATA.concepts[part.c],name=c.n.toLowerCase()
 const col=/^cartílago|^menisco/.test(name)?'#99ced2':
 /^ligamento|^tendón|^entesis/.test(name)?'#e2d6b4':
 /^arteria|^arteriola|^aorta|^arco aórtico/.test(name)?'#bf3543':
 /^vena|^vénula/.test(name)?'#416eb5':
 /^nervio/.test(name)?'#ecc56e':
 c.s==='esq'||part.c>=747&&part.c<=765?'#ecdfc1':
 c.s==='mus'||/^músculo/.test(name)?'#b14445':null
 if(col)part.col=col
}
