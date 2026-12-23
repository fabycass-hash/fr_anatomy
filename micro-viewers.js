// Procedural teaching models. Coordinates are local to each level.
;(()=>{
function shapes(T,root){
 const sphere=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,48)
 const colors=new Map()
 function mesh(geo,key,color,x,y,z,w,h,d,opacity=1){
  const id=color+'-'+opacity
  if(!colors.has(id))colors.set(id,new T.MeshStandardMaterial({color,roughness:.52,transparent:opacity<1,depthWrite:opacity===1,opacity,side:T.DoubleSide}))
  const m=new T.Mesh(geo,colors.get(id))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.userData.key=key
  root.add(m);return m
 }
 return {root,T,oval:(...a)=>mesh(sphere,...a),block:(...a)=>mesh(box,...a),rod:(...a)=>mesh(tube,...a)}
}
const pink=0xe34277,purple=0x733abb,amber=0xffb848,red=0xbd4453
function TissueViewer(g,id){
 const {oval,rod,block,root}=g
 if(id==='osteon'){
  root.rotation.x=.96
  for(let i=7;i>=1;i--){
   const r=.14+i*.106
   rod(null,i%2?0xf4c890:0xd99c69,0,0,0,r,.95-i*.046,r)
   for(let j=0;j<i+3;j++){
    const a=2*Math.PI*(j+.5*i)/(i+3)
    oval('osteocyte',0x663b54,(r-.05)*Math.cos(a),.48-i*.023,(r-.05)*Math.sin(a),.055,.022,.028).rotation.y=-a
   }
  }
  rod(null,0x753c30,0,.04,0,.15,1,.15)
  for(const sign of [-1,1])rod(null,sign===1?red:0x365e9b,sign*.065,.15,0,.048,1.2,.048)
 }else{
  for(let i=-2;i<=2;i++){
   const y=i*.32
   for(const side of [-1,1]){
    const x=side*.54
    oval('cardiomyocyte',red,x,y,0,.57,.145,.14)
    for(let j=-6;j<=6;j++)block('cardiomyocyte',0xeb8187,x+j*.07,y,.08,.012,.145,.04)
    oval('cardiomyocyte',0x57214e,x,y,.12,.115,.058,.046)
    if(i<2)oval('cardiomyocyte',red,x+.22,y+.16,0,.32,.09,.08).rotation.z=.64
   }
   block(null,0x6d2537,0,y,0,.025,.24,.18).rotation.z=.17
  }
 }
}
function CellViewer(g,{nucleus=true,mitochondriaCount=12,color=red,cardiac=false}={}){
 const {oval,block}=g,key=cardiac?'sarcomere':'matrix'
 oval(null,color,0,0,0,cardiac?1.12:.48,.42,.38,.32)
 if(nucleus)oval(null,0x604179,0,0,.15,.23,.15,.115)
 if(cardiac){
  for(const y of [-.24,.24])for(let i=-3;i<=3;i++){
   block(key,pink,i*.24,y,.14,.227,.09,.08)
   block(key,purple,i*.24,y,.19,.15,.09,.02)
  }
 }else for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  oval(null,color,.68*Math.cos(a),.68*Math.sin(a),0,.42,.025,.026).rotation.z=a
 }
 for(let i=0;i<mitochondriaCount;i++){
  const a=2*Math.PI*i/mitochondriaCount
  oval(null,amber,(cardiac?.78:.35)*Math.cos(a),.186*Math.sin(a),.22,.054,.024,.023).rotation.z=a
 }
}
const residueNames={ALA:'Alanina',ARG:'Arginina',ASN:'Asparagina',ASP:'Aspartato',CYS:'Cisteína',GLN:'Glutamina',GLU:'Glutamato',GLY:'Glicina',HIS:'Histidina',ILE:'Isoleucina',LEU:'Leucina',LYS:'Lisina',MET:'Metionina',PHE:'Fenilalanina',PRO:'Prolina',SER:'Serina',THR:'Treonina',TRP:'Triptófano',TYR:'Tirosina',VAL:'Valina'}
function molecularNote(id,chain,res,num,atom=''){
 if(id==='dna'){
  const base={DA:'Adenina · se aparea con timina',DT:'Timina · se aparea con adenina',DC:'Citosina · se aparea con guanina',DG:'Guanina · se aparea con citosina'}[res]
  if(atom.includes("'"))return 'Desoxirribosa · azúcar de cinco carbonos. Sus posiciones 3′ y 5′ definen la polaridad de la hebra.'
  if(/^(P|OP|O[12]P)/.test(atom))return 'Fosfato · forma parte del esqueleto de carga negativa que conecta los azúcares.'
  return base+'. La secuencia de las bases codifica información genética.'
 }
 const n=parseInt(num)
 const domain=id==='myosin'?(chain==='A'?'Cadena pesada · fragmento S1. Incluye el motor que une actina e hidroliza ATP y la región de palanca.':'Cadena ligera · se asocia al cuello de la miosina y estabiliza el brazo de palanca.'):
 (n<=32||n>=70&&n<=144||n>=338)?'Subdominio 1 · contribuye a la interfaz de unión a miosina.':
 n<=69?'Subdominio 2 · su bucle D participa en los contactos entre subunidades del filamento.':
 n>=181&&n<=269?'Subdominio 4 · forma una pared de la hendidura del nucleótido.':'Subdominio 3 · participa en el dominio mayor y en contactos del filamento.'
 return (residueNames[res.toUpperCase()]||res)+' · '+domain
}
function atomCloud(T,root,key){
 const {rows,scale}=atomicModels[key]
 const radii={C:1.7,O:1.52,N:1.55,P:1.8,S:1.8},covalent={C:.76,N:.71,O:.66,P:1.07,S:1.05}
 const chemical=rows.map(([chain,res,num,name,x,y,z])=>({
  el:name[0],point:new T.Vector3(x,y,z),
  color:new T.Color(({C:chain==='B'?0x45b5b8:0xf2b580,N:0x568bef,O:0xd54855,S:0xf4db55,P:0xff892a})[name[0]])
 }))
 const cloud=new T.InstancedMesh(new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({roughness:.37}),rows.length)
 // Infer nearby covalent neighbours in angstroms. No hydrogen bonds or bond orders.
 const edges=[],cells=new Map(),step=scale*2.5
 for(const a of chemical){
  const [x,y,z]=a.point.toArray().map(t=>Math.floor(t/step))
  for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)for(let k=z-1;k<=z+1;k++){
   for(const b of cells.get([i,j,k].join())||[]){
    const d=b.point.distanceTo(a.point)/scale
    if(d>.75&&d<covalent[a.el]+covalent[b.el]+.35)edges.push([a,b])
   }
  }
  const key=[x,y,z].join()
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push(a)
 }
 const bonds=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,10),new T.MeshStandardMaterial({roughness:.48}),2*edges.length)
 const matrix=new T.Matrix4(),axis=new T.Vector3(0,1,0)
 edges.forEach(([a,b],i)=>{
  const diff=b.point.clone().sub(a.point)
  const dims=new T.Vector3(.14*scale,diff.length()/2,.14*scale)
  const q=new T.Quaternion().setFromUnitVectors(axis,diff.normalize())
  for(let j=0;j<2;j++){
   bonds.setMatrixAt(i*2+j,matrix.compose(a.point.clone().lerp(b.point,.25+.5*j),q,dims))
   bonds.setColorAt(i*2+j,j?b.color:a.color)
  }
 })
 bonds.raycast=()=>{}
 root.add(cloud,bonds)
 let prior,selected=-1
 function mode(on,sticks){
  cloud.visible=on;bonds.visible=on&&sticks
  chemical.forEach(({el,point,color},i)=>{
   const r=scale*radii[el]*(sticks?.32:1)
   cloud.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(point))
   cloud.setColorAt(i,i===selected?new T.Color(0x08ffbb):color)
  })
  cloud.instanceMatrix.needsUpdate=cloud.instanceColor.needsUpdate=true
  cloud.computeBoundingSphere()
 }
 mode(true,false)
 return {cloud,mode,select(hit){
  const [chain,res,num,name,x,y,z]=rows[hit.instanceId]
  if(selected>=0)cloud.setColorAt(selected,chemical[selected].color)
  selected=hit.instanceId
  cloud.setColorAt(selected,new T.Color(0x08ffbb))
  cloud.instanceColor.needsUpdate=true
  const point=new T.Vector3(x,y,z)
  const distance=prior?' · '+(prior.distanceTo(point)/scale).toFixed(2)+' Å al anterior':''
  $('#residue').textContent='Cadena '+chain+' · '+res+' '+num+' · átomo '+name+distance+' · '+molecularNote(key,chain,res,num,name)
  prior=point
  window.focusAtom(point,scale*12)
 }}
}
function DNAViewer({T,root},render){
 const dna=atomCloud(T,root,'dna')
 $('#microControls').innerHTML='<strong>ADN B · 1BNA</strong> <button id="bonds">Ver enlaces</button><p>12 pares de bases · Toca dos átomos para medir la distancia entre sus centros.</p><div id="residue">Carbono en dos tonos por cadena · N azul · O rojo · P naranja</div><small>Enlaces covalentes estimados por distancia. Se omiten hidrógenos y órdenes de enlace.</small>'
 // Residue numbering is specific to the antiparallel 1BNA dodecamer.
 const {rows,scale}=atomicModels.dna
 const bases=new Map()
 for(const [,res,n,name,x,y,z] of rows){
  if(!bases.has(+n))bases.set(+n,{res:res[1]})
  bases.get(+n)[name]=new T.Vector3(x,y,z)
 }
 const pairs=document.createElement('select')
 pairs.setAttribute('aria-label','Enfocar par de bases')
 pairs.add(new Option('Enfocar par de bases…',''))
 const contacts=[],centres=[]
 for(let i=1;i<=12;i++){
  const a=bases.get(i),b=bases.get(25-i)
  const [pur,pyr]=['A','G'].includes(a.res)?[a,b]:[b,a]
  const sites=pur.res==='G'?[['O6','N4'],['N1','N3'],['N2','O2']]:[['N6','O4'],['N1','N3']]
  const distances=[]
  for(const [left,right] of sites){
   const start=pur[left],end=pyr[right]
   const d=start.distanceTo(end)/scale
   distances.push(d.toFixed(2))
   if(d>=2.4&&d<=3.6)contacts.push(start,end)
  }
  centres[i]=pur.N1.clone().lerp(pyr.N3,.5)
  pairs.add(new Option(a.res+i+' · '+b.res+(25-i),i))
  pairs.lastChild.dataset.lengths=distances.join(' / ')
 }
 const guides=new T.LineSegments(new T.BufferGeometry().setFromPoints(contacts),new T.LineDashedMaterial({color:0x5bfff1,dashSize:scale*.28,gapSize:scale*.17}))
 guides.computeLineDistances()
 guides.raycast=()=>{}
 guides.visible=false
 root.add(guides)
 $('#microControls').append(pairs)
 pairs.onchange=()=>{
  if(!pairs.value)return
  if(!sticks)$('#bonds').click()
  const opt=pairs.selectedOptions[0]
  $('#residue').textContent=opt.text+' · Distancias entre donantes y aceptores en Å · '+opt.dataset.lengths
  window.focusAtom(centres[pairs.value],scale*19)
 }
 $('#microControls small').textContent+=' Las líneas turquesa indican posibles puentes de hidrógeno entre bases complementarias (2,4 a 3,6 Å).'
 let sticks=false
 $('#bonds').onclick=e=>{
  sticks=!sticks;guides.visible=sticks;dna.mode(true,sticks)
  e.target.textContent=sticks?'Ver volumen':'Ver enlaces'
  render()
 }
 return {pick(keys,point,hits){if(hits.length)dna.select(hits[0])}}
}
function ProteinViewer({T,root},id,render){
 const {verts,faces,atoms,nearest,scale}=proteins[id]
 const decode=(s,Type=Uint16Array)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 const geo=new T.BufferGeometry()
 const xyz=Float32Array.from(decode(verts,Int16Array),n=>n/(id==='actin'?26000:30000))
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 geo.setIndex(new T.BufferAttribute(decode(faces),1))
 geo.computeVertexNormals()
 const ids=decode(nearest),palette=id==='actin'?[0xa72749,0xf48563,0xffca85]:[0x4e458e,0x9684d0,0xe5b1da]
 const ramp=palette.map(v=>new T.Color(v))
 const points=atoms.map(a=>new T.Vector3(...a.slice(3)))
 const colors=atoms.map(([c],i)=>{
  if(c==='B')return new T.Color(0x3abcae)
  if(c==='C')return new T.Color(0xf3af54)
  const t=i/(id==='actin'?370:799)*2
  return ramp[t<1?0:1].clone().lerp(ramp[t<1?1:2],t%1||Number(t===2))
 })
 const rgb=new Float32Array(ids.length*3)
 ids.forEach((k,i)=>colors[k].toArray(rgb,i*3))
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 const shell=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.45}))
 root.add(shell)
 const trace=new T.Group()
 root.add(trace)
 let begin=0
 for(let i=1;i<=points.length;i++){
  if(i<points.length&&atoms[i][0]===atoms[i-1][0]&&points[i].distanceTo(points[i-1])<4.6*scale)continue
  if(i-begin>=2){
   const curve=new T.CatmullRomCurve3(points.slice(begin,i))
   const tube=new T.TubeGeometry(curve,(i-begin)*4,scale*.67,8,false)
   const attr=tube.getAttribute('position'),shades=new Float32Array(attr.count*3)
   for(let j=0;j<attr.count;j++)colors[Math.min(i-1,begin+Math.floor(j/36))].toArray(shades,j*3)
   tube.setAttribute('color',new T.BufferAttribute(shades,3))
   trace.add(new T.Mesh(tube,new T.MeshStandardMaterial({vertexColors:true})))
  }
  begin=i
 }
 const marker=new T.Mesh(new T.SphereGeometry(scale*1.4,20,14),new T.MeshBasicMaterial({color:0x68fff2,depthTest:false}))
 marker.renderOrder=4;marker.visible=false;root.add(marker)
 const modes=['Superficie','Traza Cα','Ambas']
 const atom=id==='actin'?atomCloud(T,root,id):null
 if(atom)modes.push('Átomos','Enlaces')
 const title=id==='actin'?'Actina G · 1ATN · cadena A':'Miosina S1 · 1MYS · cadenas A, B y C'
 $('#microControls').innerHTML='<div class="proteinMode"></div><p><strong>'+title+'</strong> · '+atoms.length+' carbonos alfa</p><div id="residue">Toca la proteína para localizar un residuo.</div><small>Coordenadas experimentales de referencia. '+(atom?'Superficie de van der Waals aproximada a partir de átomos pesados.':'Envolvente aproximada de la traza Cα. El depósito 1MYS no resuelve las cadenas laterales.')+'</small>'+ (atom?'<small>Enlaces estimados por distancia. Toca dos átomos para medir en Å.</small>':'')+''
 function mode(i){
  if(atom)atom.mode(i>=3,i===4)
  marker.visible=false;trace.visible=i===1||i===2;shell.visible=i===0||i===2
  shell.material.transparent=i===2;shell.material.opacity=i===2?.21:1;shell.material.depthWrite=i!==2
  shell.material.needsUpdate=true
  for(const [j,b] of [...$('.proteinMode').children].entries())b.classList.toggle('selected',j===i)
 }
 modes.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>{mode(i);render()}
  $('.proteinMode').append(b)
 })
 const select=document.createElement('select')
 select.setAttribute('aria-label','Localizar residuo')
 select.add(new Option('Localizar un residuo…',''))
 atoms.forEach(([c,r,n],i)=>select.add(new Option(c+' · '+(residueNames[r.toUpperCase()]||r)+' '+n,i)))
 $('#microControls').append(select)
 select.onchange=()=>{
  if(select.value==='')return
  mode(1)
  const i=Number(select.value),[chain,name,index]=atoms[i]
  marker.position.copy(points[i]);marker.visible=true
  $('#residue').textContent='Cadena '+chain+' · '+name+' '+index+' · '+molecularNote(id,chain,name,index)
  window.focusAtom(points[i],scale*14)
  render()
 }
 mode(0)
 return {pick(keys,origin,hits){
  const hit=hits.find(h=>h.object!==marker&&h.object.visible&&h.object.parent.visible)
  if(!hit)return
  if(atom&&hit.object===atom.cloud)return atom.select(hit)
  const p=root.worldToLocal(hit.point.clone())
  let nearest=0
  points.forEach((v,i)=>{if(v.distanceToSquared(p)<points[nearest].distanceToSquared(p))nearest=i})
  window.focusAtom(points[nearest],scale*14)
  marker.position.copy(points[nearest]);marker.visible=true
  select.value=String(nearest)
  const [chain,name,index]=atoms[nearest]
  $('#residue').textContent='Cadena '+chain+' · '+name+' '+index+' · Cα más cercano · '+molecularNote(id,chain,name,index)
  render()
 }}
}
function SarcomereViewer(g,render){
 const {block,rod,oval,T}=g
 const controls=$('#microControls')
 controls.innerHTML=`<label>Contracción <output id="percent"></output><input aria-label="Contracción" type="range" min="0" max="100" value="0"></label>
 <div class="frag"><button id="play">Reproducir</button><button id="labels">Ocultar etiquetas</button><button id="bandQuiz">Practicar bandas</button></div>
 <div id="measures"></div><strong id="bandResult" role="status"></strong>`
 const labels=[],moving=[]
 let quiz=false,visible=true,frame=0,direction=1,value=0
 function label(text,x,y){
  const el=document.createElement('span')
  el.className='microLabel';el.textContent=text;$('#body3').append(el)
  const point=new T.Vector3(x,y,0)
  labels.push({el,point});return point
 }
 const band=block('A',0x885acb,0,-.62,0,1.6,.16,.12)
 const h=block('H',amber,0,.61,0,.8,.14,.11)
 label('Banda A',0,-.84);label('Zona H',0,.82)
 block('M',0x46245e,0,0,0,.027,.89,.43)
 label('M',0,.32)
 for(let row=-1;row<=1;row++){
  const y=row*.28
  const shaft=rod('myosin',purple,0,y,0,.042,1.6,.042)
  shaft.rotation.z=Math.PI/2
  for(const s of [-1,1])for(let i=1;i<=9;i++){
   oval('myosin',purple,s*i*.08,y+.062,0,.026,.064,.032).rotation.z=s*.49
  }
 }
 for(const s of [-1,1]){
  const z=block('Z',0x304258,0,0,0,.028,1,.46)
  const tag=label('Z',0,.58),it=label('I',0,-.84)
  const ib=block('I',0x269796,0,-.62,0,1,.16,.12)
  const thin=new T.Group()
  g.root.add(thin)
  for(let row=-1;row<=1;row++)for(let i=0;i<24;i++)for(const strand of [-1,1]){
   const a=i*.66
   thin.add(oval('actin',pink,-s*(.014+i*.672/23),row*.28+.135+.022*strand*Math.sin(a),.022*strand*Math.cos(a),.023,.023,.023))
  }
  moving.push(d=>{
   z.position.x=thin.position.x=tag.x=s*d/2
   ib.scale.x=(d-1.6)/2
   ib.position.x=it.x=s*(.8+ib.scale.x/2)
  })
 }
 function update(v){
  value=v
  const d=2.2-.004*v
  moving.forEach(f=>f(d))
  h.scale.x=d-1.4
  $('#percent').textContent=Math.round(v)+' %'
  $('#microControls input').value=Math.round(v)
  $('#measures').textContent='Z–Z '+d.toFixed(2)+' · A '+band.scale.x.toFixed(2)+' · I total '+(d-1.6).toFixed(2)+' · H '+h.scale.x.toFixed(2)+' µm'
 }
 function pause(){cancelAnimationFrame(frame);frame=0;$('#play').textContent='Reproducir'}
 $('#play').onclick=()=>{
  if(frame)return pause()
  let last=performance.now()
  function tick(now){
   const v=value+direction*(now-last)/32
   last=now
   if(v>=100||v<=0)direction*=-1
   update(Math.max(0,Math.min(100,v)));render();frame=requestAnimationFrame(tick)
  }
  $('#play').textContent='Pausar';frame=requestAnimationFrame(tick)
 }
 $('#microControls input').oninput=e=>{pause();update(+e.target.value);render()}
 $('#labels').onclick=e=>{
  visible=!visible;e.target.textContent=visible?'Ocultar etiquetas':'Mostrar etiquetas';render()
 }
 function practice(on){
  quiz=on;$('#labels').disabled=on;$('#measures').hidden=on
  $('#bandQuiz').textContent=on?'Salir de práctica':'Practicar bandas'
  $('#bandResult').textContent=on?'Toca la Banda A':''
  render()
 }
 $('#bandQuiz').onclick=()=>practice(!quiz)
 update(0)
 return {
  project(cam){
   for(const {el,point} of labels){
    const pos=point.clone().project(cam)
    el.hidden=quiz||!visible||Math.abs(pos.z)>1
    el.style.left=50*(1+pos.x)+'%';el.style.top=50*(1-pos.y)+'%'
   }
  },
  pick([key],point){
   if(quiz){
    const ok=key==='A'
    if(ok)practice(false)
    $('#bandResult').textContent=ok?'✓ Correcto. La banda A abarca los filamentos gruesos.':'Intenta otra vez. Busca el tramo que mantiene su longitud.'
    $('#bandResult').style.color=ok?'var(--correct)':'var(--bad)'
   }else if(key==='actin'||key==='myosin')visitMicro(key,point)
  },
  dispose(){cancelAnimationFrame(frame)}
 }
}
function SmallMolecule({T,root,oval,rod},render,gas){
 const control=$('#microControls')
 const molecules=gas?[
  {atoms:[['O',-.604,.82,0],['O',.604,.82,0]],links:[[0,1,2]]},
  {atoms:[['O',-1.16,-.82,0],['C',0,-.82,0],['O',1.16,-.82,0]],links:[[0,1,2],[1,2,2]]}
 ]:[acetylcholine]
 control.innerHTML='<strong>'+(gas?'O₂ y CO₂ · geometría de referencia':'Acetilcolina · conformación calculada')+'</strong><p id="residue" aria-live="polite">Toca un átomo para identificarlo.</p><button id="volumeMode">Ver volumen</button>'
 if(gas){
  const back=document.createElement('button')
  back.textContent='Volver al intercambio gaseoso'
  back.onclick=()=>MicroExplorer(MICRO_TREE.gas)
  control.append(back)
 }
 const balls=[],bonds=[],scale=gas?.74:.28
 for(const mol of molecules){
  const points=mol.atoms.map(([,x,y,z])=>new T.Vector3(x,y,z).multiplyScalar(scale))
  const links=mol.links
  mol.atoms.forEach(([el],i)=>{
   const size=scale*({H:1.2,C:1.7,N:1.55,O:1.52})[el]
   const color=({H:0xfafafa,C:0x484e64,O:0xe84540,N:0x3769d8})[el]
   const ball=oval('atom',color,...points[i].toArray(),size*.27,size*.27,size*.27)
   const parent=el==='H'?links.find(([a,b])=>b===i||a===i).slice(0,2).find(n=>n!==i):i
   const note=gas?(points.length===2?'Oxígeno molecular · O–O ≈ 1,21 Å. Difunde del alvéolo a la sangre.':'Dióxido de carbono · molécula lineal, C–O ≈ 1,16 Å. Difunde hacia el alvéolo.'):
    parent<4?'Grupo éster · la acetilcolinesterasa hidroliza este enlace para producir colina y acetato.':parent<6?'Puente de dos carbonos entre el oxígeno del éster y el nitrógeno.':'Amonio cuaternario · aporta la carga positiva de la acetilcolina.'
   ball.userData.note=({H:'Hidrógeno',O:'Oxígeno',N:'Nitrógeno',C:'Carbono'})[el]+' · '+note
   balls.push({ball,size})
  })
  for(const [a,b,order] of links){
   const axis=points[b].clone().sub(points[a])
   for(let j=0;j<order;j++){
    const mid=points[a].clone().lerp(points[b],.5)
    const offset=new T.Vector3(-axis.y,axis.x,0).normalize().multiplyScalar(scale*.16*(j-(order-1)/2))
    const link=rod(null,0xb7b7c0,...mid.add(offset).toArray(),.055*scale,axis.length(),.055*scale)
    link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize())
    bonds.push(link)
   }
  }
 }
 let space=false
 $('#volumeMode').onclick=e=>{
  space=!space
  for(const {ball,size} of balls)ball.scale.setScalar(size*(space?1:.27))
  bonds.forEach(b=>b.visible=!space)
  e.target.textContent=space?'Ver enlaces':'Ver volumen'
  render()
 }
 return {pick(keys,point,hits){
  const hit=hits.find(h=>h.object.userData.note)
  if(!hit)return
  $('#residue').textContent=hit.object.userData.note
  window.focusAtom(hit.object.position,1.75)
 }}
}
function MicroExplorer(node){
 window.microStage((T,root,render)=>{
  const g=shapes(T,root)
  if(node.id==='transmitter')return SmallMolecule(g,render,false)
  if(node.id==='dna')return DNAViewer(g,render)
  const detail=landscape(g,node,render)
  if(detail)return detail
  if(node.id==='sarcomere')return SarcomereViewer(g,render)
  if(node.level===2)TissueViewer(g,node.id)
  if(node.id==="osteocyte")CellViewer(g,{mitochondriaCount:6,color:0x519caa})
  if(node.id==="cardiomyocyte")CellViewer(g,{cardiac:node.id==='cardiomyocyte',mitochondriaCount:node.id==='osteocyte'?6:14,color:node.id==='osteocyte'?0x519caa:red})
  if(node.level===5)return ProteinViewer(g,node.id,render)
  return {pick(keys,point){const key=keys.find(k=>node.childrenIds.includes(k))||node.childrenIds[0];if(key)visitMicro(key,point)}}
 })
}
Object.assign(window,{gasShapes:shapes,SmallMolecule,MicroExplorer,CellViewer,TissueViewer,SarcomereViewer})
})()
