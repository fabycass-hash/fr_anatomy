// Separate anatomical specimens. Do not mix source frames with the transformed whole-body model.
for(const [en,[group,n,la,meshes]] of Object.entries(myology)){
 const tissue=/fascia|aponeurosis|ligament|tendon|sheath|tendinous|retinaculum|bursa|septum|iliopectineal arch|linea alba/i.test(en)
 const region=tissue?'Fascias, bolsas y vainas':group
 const name='Miología · '+region
 let set=zoneSets.find(z=>z.name===name)
 if(!set){
  set={name,ids:[],files:['Myology'],s:'mus'}
  zoneSets.push(set)
 }
 const c=ANAT_DATA.concepts.length
 const base=ANAT_DATA.concepts.find(v=>v.s==='mus'&&v.n.toLowerCase()===n.toLowerCase())
 ANAT_DATA.concepts.push({n,g:name,s:'Myology',d:base?.d||'Referencia regional de Z-Anatomy. '+(la||en)+'.',f:[['Terminología latina',la||'—'],['Original',en]],regional:true})
 set.ids.push(c)
 for(const [id,sd] of meshes)ANAT_DATA.parts.push({id,c,sd,en,col:tissue?'#e8d6bd':'#ad4142'})
}
