// Modelos a escala local. Los colores y movimientos son didácticos.
function showSpecimen(id){
 const bytes=Uint8Array.from(atob(bpPacked),s=>s.charCodeAt(0)).buffer
 microStage((T,root,render,renderer)=>{
  const palette={wall:0xb95346,artery:0xd24130,vein:0x51519a,intestine:0xde9072}
  const surfaces={}
  for(const [key,type,start,count,length] of bpSurfaces[id]){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.BufferAttribute(new Float32Array(bytes,start,count*3),3))
   geom.setAttribute('normal',new T.BufferAttribute(new Int16Array(bytes,start+12*count,count*3),3,true))
   geom.setIndex(new T.BufferAttribute(new Uint16Array(bytes,start+18*count,length),1))
   const material=surfaces[type]??=new T.MeshStandardMaterial({color:palette[type],side:T.DoubleSide,roughness:.48})
   const part=new T.Mesh(geom,material)
   part.userData.key=key;root.add(part)
  }
  const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3())
  const scale=2.08/Math.max(size.x,size.y,size.z)
  root.scale.setScalar(scale)
  root.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
  if(Number(id)===551){
   const plane=new T.Plane(new T.Vector3(0,0,-1),2)
   renderer.localClippingEnabled=true
   for(const material of Object.values(surfaces))material.clippingPlanes=[plane]
   $('#picked').insertAdjacentHTML('beforeend','<label class="heartSlice">Corte frontal · Pared y cavidades<input aria-label="Profundidad del corte" type="range" value="0" min="0" max="100"></label>')
   $('.heartSlice input').oninput=e=>{plane.constant=1.2-e.target.value*.019;render()}
  }
  return {pick(hits,point){if(hits.length)exploreInside(id,point)},dispose(){renderer.localClippingEnabled=false}}
 })
 $('#body3').dataset.meshes=bpSurfaces[id].length
 $('#viewer').classList.add('specimen')
 $('#picked').insertAdjacentHTML('beforeend','<small>BodyParts3D 4.0 · '+bpSurfaces[id].length+' mallas · Referencia masculina</small>')
}
function landscape(g,node,render){
 const {T,root,oval,block,rod}=g
 const id=node.id,next=node.childrenIds[0]
 const rose=0xdb796b,wine=0x972841,gold=0xffbc54,ivory=0xffd9ab,blue=0x43bdd2,violet=0x754463
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin
 let seed=739
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const paints=new Map()
 function tube(points,r,color,key=next){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.46,side:T.DoubleSide}))
  const m=new T.Mesh(new T.TubeGeometry(curve,Math.max(12,points.length*3),r,9,false),paints.get(color))
  m.userData.key=key;root.add(m);return m
 }
 function branch(x,y,z,a,r,depth,color=ivory){
  const u=x+r*cos(a),v=y+r*sin(a)
  tube([[x,y,z],[(x+u)*.5+.03,(y+v)*.5-.02,z+.04],[u,v,z]],.012*depth,color)
  if(depth>1)for(const sign of [-1,1])branch(u,v,z+.03,a+sign*(.25+rand()*.5),r*.62,depth-1,color)
 }
 const moving=[]
 function flow(sign,offset,x,y,z,h,color,key=next){
  const o=oval(key,color,x,y,z,.024,.024,.024)
  moving.push(t=>{o.position.y=y+sign*((t*.00026+offset)%1-.5)*h})
 }
 function erythrocyte(x,y,z,s){
  const mesh=oval(next,0xc72436,x,y,z,s,s,s*.42)
  mesh.geometry=mesh.geometry.clone()
  const pos=mesh.geometry.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)*(1-.72*Math.exp(-4*(pos.getX(i)**2+pos.getY(i)**2))))
  mesh.geometry.computeVertexNormals()
  mesh.rotation.set(rand()*.8,rand()*.8,0)
 }
 function vessel(y){
  tube([[-1.6,y,0],[0,y+.03,0],[1.6,y,0]],.115,wine)
  for(let j=-5;j<=5;j++)erythrocyte(.26*j,y+.02,.094,.09)
 }
 function membrane(y,color){
  for(let i=0;i<40;i++)oval(next,color,-1.37+i*.07,y+.014*sin(i*.6),.09,.046,.045,.075)
 }
 function brush(x,y,z,r,h,key=next){
  rod(key,gold,x,y+h/2,z,r,h,r)
  oval(key,ivory,x,y+h,z,r,r,r)
 }
if(id==='lumen'){
  // Folded intestinal wall, viewed from the lumen. One instanced draw for the villi.
  const rings=72,segments=80,vertices=[],indices=[]
  function wall(t,a){
   const r=1.14+.16*cos(t*5.6+sin(a*3))+.075*sin(a*5+t)
   return new T.Vector3(r*cos(a)+.013*t*t,r*sin(a)+.12*sin(t),3.4-t)
  }
  for(let j=0;j<=rings;j++)for(let i=0;i<=segments;i++){
   vertices.push(...wall(j*.16,i*tau/segments).toArray())
   const k=j*(segments+1)+i
   if(j&&i)indices.push(k-1,k,k-segments-2,k,k-segments-1,k-segments-2)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  const wallMesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0xaf543e,side:T.DoubleSide}))
  wallMesh.userData.key=next;root.add(wallMesh)
  const hairs=new T.InstancedMesh(new T.SphereGeometry(1,7,6),new T.MeshStandardMaterial({color:0xf3a077,roughness:.65}),3800)
  const transform=new T.Object3D()
  for(let i=0;i<hairs.count;i++){
   const t=rand()*10.6,a=rand()*tau
   transform.position.copy(wall(t,a))
   transform.rotation.set(0,rand()*.35,a)
   transform.scale.set(.085+rand()*.106,.042,.051)
   transform.updateMatrix()
   hairs.setMatrixAt(i,transform.matrix)
  }
  hairs.userData.key=next;root.add(hairs)
  const light=new T.PointLight(0xffc09a,2,6)
  light.position.set(0,0,1);root.add(light)
 }else if(id==='villus'){
  // Cross a patch of the mucosal surface. Distant villi form a receding field.
  for(let k=0;k<8;k++)for(let i=-6;i<=6;i++){
   const x=.31*i+.1*rand(),z=.42-k*.39,y=-1.14+k*.18,h=.85+.42*rand()
   const tip=x+.08*sin(k+i)
   tube([[x,y,z],[x+.08,y+h*.48,z],[tip,y+h,z]],.135,[0xec9773,0xc46758,0xe68867][(k+i+12)%3])
   oval(next,0xe99878,tip,y+h,z,.135,.19,.14)
  }
  root.rotation.x=.17
 }else if(id==='brush'){
  for(let j=0;j<10;j++)for(let i=-9;i<=9;i++){
   const x=i*.15+(j%2)*.07,y=-.88+.094*j
   brush(x,y,.48-.19*j,.066,.61+rand()*.32)
  }
  root.rotation.x=.16
 }else if(id==='enterocyte'){
  for(let i=-3;i<=3;i++){
   const x=i*.36
   block(null,rose,x,-.1,0,.35,1.46,.36)
   oval(null,violet,x,-.49,.17,.102,.194,.075)
   for(let j=0;j<8;j++)brush(x-.15+j*.043,.63,.12,.018,.24+.05*rand())
   for(let j=0;j<7;j++)oval(null,0xeea357,x-.135+.27*rand(),-.18+.72*rand(),.19,.021,.065,.018).rotation.z=rand()-.5
  }
  vessel(-.98)
 }else if(id==='myocardium'||id==='fiber'||id==='fibril'){
  const heart=id==='myocardium',fine=id==='fibril'
  for(let j=-3;j<=3;j++){
   const y=j*.26
   tube([[-1.7,y,0],[0,y+.015,0],[1.7,y,0]],.124,j%2?rose:0xc3564d)
   for(let k=-2;k<=2;k++)tube([[-1.6,y+.038*k,.095],[0,y+.015+.038*k,.112],[1.6,y+.038*k,.095]],.009,0xf5ad85)
   const step=fine?.55:.108
   for(let i=-1.65;i<1.7;i+=step){
    block(next,fine?0x822849:0xf7b89c,i,y+.01,.123,.012,.195,.008)
    if(fine)block(next,wine,i+.275,y,.124,.34,.18,.009,.61)
   }
   if(!fine)oval(next,violet,.82*sin(j*4+1),y+(heart?0:.086),.14,.14,.057,.04)
   if(heart&&j<3)tube([[.55*cos(j)-.25,y,.01],[.55*cos(j),y+.13,.06],[.55*cos(j)+.22,y+.26,0]],.09,rose)
  }
  if(heart)vessel(.44)
  root.rotation.z=.45
 }else if(id==='matrix'){
  for(let j=-7;j<=7;j++){
   const y=.148*j
   for(let k=0;k<3;k++)tube(Array.from({length:42},(_,i)=>[i*.076-1.55,y+.039*sin(i+k*tau/3),.039*cos(i+k*tau/3)]),.026,ivory)
   for(let i=0;i<14;i++)block(null,0x96c5ca,rand()*2.7-1.35,y+.067,.034,.077,.035,.026).rotation.z=rand()*.35
  }
  root.rotation.z=-.5
 }else if(id==='alveolus'){
  for(let j=0;j<22;j++){
   const a=j*2.4,r=.24*Math.sqrt(j),x=r*cos(a),y=r*sin(a),z=-r*.47
   oval(next,0xe49388,x,y,z,.31,.32,.29,.78)
   for(let k=0;k<2;k++)tube(Array.from({length:16},(_,i)=>{
    const u=i*tau/15
    return [x+.26*cos(u),y+.255*sin(u+k*.6),z+.14+.055*sin(3*u)]
   }),.018,k?wine:0x665190)
  }
 }else if(id==='barrier'||id==='gas'||id==='filter'){
  if(id==='gas'){
   $('#microControls').innerHTML='<p>Azul · O₂ hacia la sangre. Dorado · CO₂ hacia el alvéolo.</p><button id="gasDetail">Ver moléculas de O₂ y CO₂</button>'
   $('#gasDetail').onclick=()=>microStage((T,root,render)=>window.SmallMolecule(window.gasShapes(T,root),render,true))
  }
  const renal=id==='filter'
  block(next,0xab3747,0,-.65,-.1,3,.82,.4,.58)
  for(let i=-3;i<=3;i++)erythrocyte(i*.42,-.61+rand()*.22,.23,.19)
  for(let i=0;i<3;i++)block(next,[0xd98178,ivory,0xf6a185][i],0,-.19+.085*i,0,3,.083,.37,.83)
  if(renal)for(let i=-7;i<=7;i++)oval(next,0xd79958,i*.19,.09,.08,.083,.132,.19)
  else oval(next,violet,-.74,.04,.03,.24,.12,.15)
  if(id!=='barrier')for(let j=-6;j<=6;j++)for(let k=0;k<4;k++){
   const up=renal||j%2===0
   flow(up?1:-1,rand(),j*.19+.085,.12,.32,1.78,up?gold:blue)
  }
 }else if(id==='neuron'||id==='melanocyte'){
  const pigment=id==='melanocyte',x=pigment?0:-.47
  if(pigment)for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)oval(null,rose,i*.42,j*.45,-.4,.24,.25,.2)
  oval(next,pigment?0x8e4939:0xe6986a,x,0,0,.29,.255,.2)
  oval(next,violet,x,0,.17,.12,.12,.068)
  for(let i=0;i<9;i++){
   const a=.66+i*.63
   branch(x+.14*cos(a),.14*sin(a),0,a,.36,3,pigment?0x9b5430:0xffad79)
   if(pigment)for(let k=0;k<7;k++)oval(null,0x392321,(.18+.046*k)*cos(a),(.18+.046*k)*sin(a),.19,.019,.021,.017)
  }
  if(!pigment)tube([[-.25,0,0],[.3,-.04,0],[.86,.14,.07],[1.3,0,0]],.062,gold)
 }else if(id==='axon'){
  tube([[-1.4,0,0],[0,0,0],[.41,0,0]],.068,gold)
  for(let i=-3;i<=0;i++)oval(next,ivory,i*.44+.09,0,0,.205,.132,.13)
  for(let j=-2;j<=2;j++){
   tube([[.35,0,0],[.64,j*.19,0],[1,j*.36,0]],.034,gold)
   oval(next,rose,1,j*.36,0,.11,.095,.096)
  }
 }else if(id==='synapse'||id==='vesicle'){
  const single=id==='vesicle'
  if(single)oval(next,0xe8966b,0,0,0,.85,.85,.85,.36)
  else{
   oval(null,rose,0,.84,-.18,1,.74,.42,.66)
   membrane(.14,rose);membrane(-.21,0x74b4b7)
   for(let j=-4;j<=4;j++)block(null,0x468884,j*.29,-.38,0,.11,.34,.18)
   if(id==='synapse')for(let j=-3;j<=3;j++)oval('vesicle',0xb094d1,j*.246,.4+rand()*.42,.32,.116,.116,.116)
  }
  for(let i=0;i<42;i++){
   const a=rand()*tau,r=.73*Math.sqrt(rand())
   oval('transmitter',gold,single?r*cos(a):i?rand()*1.9-.95:0,single?r*sin(a):i?rand()*.22-.145:0,rand()*.34,.034,.034,.034)
  }
 }else if(id==='nephron'){
  oval(next,wine,-.59,.64,0,.3,.31,.31)
  for(let i=0;i<14;i++)oval(next,rose,-.59+.21*cos(i*2.4),.64+.2*sin(i*2.4),.19,.091,.132,.11)
  tube([[-.56,.43,0],[-.94,.24,0],[-.55,.12,0],[-.82,-.1,0],[-.27,-.02,0],[-.17,-.95,0],[.12,-.95,0],[.22,.46,0],[.57,.72,0],[.41,.27,0],[.85,.2,0]],.064,ivory)
  tube([[.85,.91,0],[.85,0,0],[.85,-1,0]],.094,0xc98854,null)
 }else if(id==='glomerulus'){
  for(let i=0;i<10;i++){
   const a=i*tau/10
   tube([[0,-.75,0],[.7*cos(a),.68*sin(a),.31*cos(2*a)],[.74*cos(a+.84),.66*sin(a+.84),.29*sin(3*a)],[.06,-.65,0]],.09,wine)
  }
  for(let i=-1;i<=1;i++){
   oval(next,0xeaab67,i*.44,.29*cos(3*i),.44,.146,.115,.083)
   for(let k=0;k<6;k++)branch(i*.44,.29*cos(3*i),.44,k*tau/6,.16,2,gold)
  }
 }else if(id==='podocyte'){
  block(next,wine,0,0,-.2,2.6,2,.28)
  for(const s of [-1,1]){
   tube([[-1.3,s*.69,0],[0,s*.65,0],[1.3,s*.69,0]],.18,s>0?ivory:rose)
   for(let i=-5;i<=5;i++){
    const x=i*.23+s*.057
    tube([[x,s*.64,0],[x+.035,s*.26,.11],[x,-s*.36,.1]],.05,s>0?ivory:rose)
   }
  }
 }else if(id==='epidermis'){
  for(let j=0;j<7;j++)for(let i=-5;i<=5;i++){
   const y=-.74+.32*j-.019*j*j
   oval(next,[wine,rose,rose,rose,0xe9a278,0xf1be8e,ivory][j],i*.28+.065*(j%2),y,0,.173,.201-.023*j,.17)
   if(j<5)oval(next,violet,i*.28+.065*(j%2),y,.16,.054,.077-.012*j,.027)
  }
 }else if(id==='keratin'){
  oval(next,rose,.19,.08,0,.72,.72,.47,.61)
  oval(next,violet,.19,.08,.24,.28,.27,.22)
  for(let i=0;i<28;i++){
   const a=i*tau/28
   tube([[.19+.32*cos(a),.08+.32*sin(a),.22],[.19+.49*cos(a+.16),.08+.49*sin(a+.16),.2],[.19+.7*cos(a),.08+.7*sin(a),0]],.009,ivory)
  }
  branch(-1,-.55,.36,.85,.72,4,0x81432b)
 }else return null
 let frame
 if(moving.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  function animate(t){moving.forEach(fn=>fn(t));render();frame=requestAnimationFrame(animate)}
  frame=requestAnimationFrame(animate)
 }
 return {pick(keys,point){
  const target=keys.find(k=>node.childrenIds.includes(k))
  if(target)visitMicro(target,point)
 },dispose(){cancelAnimationFrame(frame)}}
}
