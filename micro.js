import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import atp from './atp.json'

const notes={
 Fascículo:'El perimisio rodea cada conjunto de fibras musculares esqueléticas.',
 'Fibra muscular':'Cada fibra es una célula multinucleada. El endomisio rodea cada fibra.',
 Miofibrilla:'Las miofibrillas contienen sarcómeros en serie. Las estrías corresponden a la organización de los filamentos.',
 Sarcómero:'Unidad contráctil entre dos discos Z. Al acortarse, aumenta la superposición de filamentos sin cambiar su longitud.',
 'Disco Z':'Ancla filamentos delgados en el límite entre sarcómeros.',
 Actina:'El filamento delgado se desliza hacia la línea M durante el acortamiento.',
 Miosina:'La cabeza de miosina une ATP y se desprende de la actina. La hidrólisis prepara la cabeza para otro ciclo.',
 'Línea M':'Proteínas del centro del sarcómero estabilizan los filamentos gruesos.',
 Osteona:'En el hueso compacto, laminillas concéntricas rodean el conducto central.',
 'Conducto central':'El conducto de Havers contiene pequeños vasos y fibras nerviosas.',
 Laminillas:'La matriz ósea mineralizada se dispone en capas concéntricas.',
 'Arteria muscular':'Ejemplo de pared arterial. Las proporciones de las túnicas varían según el vaso.',
 Adventicia:'Tejido conjuntivo externo que une el vaso con su entorno.',
 Media:'El músculo liso de la túnica media regula el calibre arterial.',
 Íntima:'El endotelio de la túnica íntima está en contacto con la sangre.',
 'Axón mielinizado':'En las fibras mielinizadas la conducción es saltatoria entre nodos de Ranvier.',
 Axón:'Prolongación neuronal que conduce potenciales de acción.',
 Mielina:'Vaina rica en lípidos que reduce la fuga de corriente entre nodos.',
 'Célula animal':'Modelo general de una célula nucleada. La morfología cambia según el tejido.',
 Núcleo:'La envoltura nuclear separa el genoma nuclear del citoplasma.',
 Mitocondria:'La membrana interna se pliega en crestas donde se localiza la ATP sintasa.',
 Crestas:'El gradiente electroquímico de protones impulsa la síntesis de ATP a partir de ADP y fosfato.',
 ATP:'Adenosín trifosfato (ATP⁴⁻). Conformación calculada con RDKit, sin magnesio ni solvente. Las barras indican conectividad.'
}
const elements={C:['Carbono',0x536074],N:['Nitrógeno',0x376ace],O:['Oxígeno',0xe33437],P:['Fósforo',0xff9825],H:['Hidrógeno',0xffffff]}
window.exploreInside=id=>{
 if(!premium()||alone!==id)return
 const type=concepts[id].s
 const steps=[...({mus:['Fascículo','Fibra muscular','Miofibrilla','Sarcómero'],esq:['Osteona'],ner:['Axón mielinizado'],car:['Arteria muscular']}[type]||['Célula animal']),'Mitocondria','ATP']
 popup(nameOf(id),`<small>Modelos didácticos de referencia · Sin escala común. No representan una biopsia de la pieza.</small>
 <div id="scales" class="frag"></div><div id="micro" style="height:min(38dvh,370px);background:radial-gradient(#fff,#e2e6ea);border-radius:16px"></div>
 <label id="shortening">Acortamiento <input type="range" min="0" max="100" value="0"></label>
 <div class="frag" id="legend"></div><p id="microInfo" aria-live="polite"></p><small>Gira, amplía o toca un componente para identificarlo.</small>`)
 const host=$('#micro'),renderer=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=renderer.domElement
 host.append(canvas)
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.03,120),group=new T.Group()
 const light=new T.DirectionalLight(0xfff6ed,2.5)
 light.position.set(4,7,4)
 scene.add(group,new T.HemisphereLight(0xffffff,0xa1abbc,1.85),light)
 const controls=new OrbitControls(camera,canvas)
 controls.minDistance=2;controls.maxDistance=50
 const draw=()=>renderer.render(scene,camera)
 controls.addEventListener('change',draw)
 const resize=()=>{
  camera.aspect=host.clientWidth/host.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(host.clientWidth,host.clientHeight)
  draw()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host)
 const ball=new T.SphereGeometry(1,20,14),tube=new T.CylinderGeometry(1,1,1,32),shell=new T.CylinderGeometry(1,1,1,56,1,true)
 const mats=new Map()
 function add(name,color,geometry,x,y,z,sx,sy,sz){
  if(!mats.has(name))mats.set(name,new T.MeshStandardMaterial({color,roughness:.47,side:T.DoubleSide}))
  const obj=new T.Mesh(geometry,mats.get(name))
  obj.name=name;obj.position.set(x,y,z);obj.scale.set(sx,sy,sz)
  group.add(obj)
  return obj
 }
 function rod(name,color,x,y,z,r,len,hollow=false){
  add(name,color,hollow?shell:tube,x,y,z,r,len,r).rotation.z=Math.PI/2
 }
 function info(name){
  const text=notes[name]||'Elemento del modelo molecular del ATP.'
  $('#microInfo').textContent=name+' · '+text
  for(const [key,mat] of mats)mat.emissive.setHex(key===name?0x49330d:0)
  draw()
 }
 function build(step){
  group.clear()
  const red=0xb23d40,rose=0xe98678,blue=0x277aa6,gold=0xf8bb55
  if(step==='Fascículo'||step==='Fibra muscular'){
   rod(step,rose,-1,0,0,1.64,4,true)
   for(let i=0;i<19;i++){
    const a=i*Math.PI/(i<6?3:6),r=i===18?0:i<6?.63:1.26
    rod(step==='Fascículo'?'Fibra muscular':'Miofibrilla',red,i===18?.4:-.4,r*Math.sin(a),r*Math.cos(a),.29,i===18?6.8:5.2)
   }
  }else if(step==='Miofibrilla'){
   for(let j=-1;j<=1;j++){
    rod('Sarcómero',rose,2.4*j,0,0,.86,2.4)
    rod('Miosina',red,2.4*j,0,0,.87,1.55)
    rod('Disco Z',blue,2.4*j-1.2,0,0,.9,.08)
   }
   rod('Disco Z',blue,3.6,0,0,.9,.08)
  }else if(step==='Sarcómero'){
   const z=3.8-Number($('#shortening input').value)*.013
   rod('Línea M',gold,0,0,0,.64,.08)
   rod('Miosina',red,0,0,0,.23,4.6)
   for(const sign of [-1,1]){
    rod('Disco Z',blue,sign*z,0,0,1.3,.12)
    for(let j=0;j<4;j++){
     const a=j*Math.PI/2
     for(let k=0;k<30;k++){
      const t=k*.57,r=.91+.08*Math.cos(t)
      add('Actina',blue,ball,sign*(z-k*.079),r*Math.cos(a)+.09*Math.sin(t)*Math.sin(a),r*Math.sin(a)-.09*Math.sin(t)*Math.cos(a),.109,.109,.109)
     }
     for(let k=1;k<10;k++){
      const head=add('Miosina',red,ball,sign*k*.235,.48*Math.cos(a),.48*Math.sin(a),.11,.34,.11)
      head.rotation.x=a;head.rotation.z=.44*sign
     }
    }
   }
  }else if(step==='Arteria muscular'){
   rod('Adventicia',0xe2b495,-1,0,0,1.62,4,true)
   rod('Media',red,-.4,0,0,1.47,5.2,true)
   rod('Íntima',rose,0,0,0,1.17,6,true)
  }else if(step==='Osteona'){
   for(let i=1;i<=7;i++)rod('Laminillas',0xe1bc8a,-i*.19,0,0,.34+i*.2,6-i*.38,true)
   rod('Conducto central',red,0,0,0,.31,6.5,true)
  }else if(step==='Axón mielinizado'){
   rod('Axón',gold,0,0,0,.34,7.6)
   for(let i=-1;i<=1;i++)rod('Mielina',0x85bfc6,2.4*i,0,0,.74,2.12)
  }else if(step==='Célula animal'){
   add(step,rose,ball,0,0,0,3,2,1.6)
   mats.get(step).transparent=true;mats.get(step).opacity=.24;mats.get(step).depthWrite=false
   add('Núcleo',blue,ball,-.9,0,0,1,1,1)
   for(let i=-1;i<=1;i++)add('Mitocondria',red,ball,1,i,.5,.63,.25,.23)
  }else if(step==='Mitocondria'){
   add(step,red,ball,0,0,0,3,1.46,1.46)
   for(let i=-4;i<=4;i++)add('Crestas',gold,ball,i*.53,.16*(i%2),.88,.18,1.05,.41)
   mats.get(step).transparent=true;mats.get(step).opacity=.33;mats.get(step).depthWrite=false
  }else{
   const points=atp.atoms.map(([key,...xyz])=>{
    const [label,color]=elements[key],r=key==='H'?.13:.22
    const v=new T.Vector3(...xyz).multiplyScalar(.49)
    add(label,color,ball,...v.toArray(),r,r,r)
    return v
   })
   for(const [i,j] of atp.bonds){
    const axis=points[i].clone().sub(points[j])
    const mid=points[i].clone().lerp(points[j],.5)
    add('Enlace',0x91959b,tube,...mid.toArray(),.052,axis.length(),.052).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
   }
  }
  draw()
 }
 function button(label,action,selected){
  const b=document.createElement('button')
  b.textContent=label;b.className=selected?'selected':'soft';b.onclick=action
  return b
 }
 function showScale(step){
  $('#scales').replaceChildren(...steps.map(s=>button(s,()=>showScale(s),s===step)))
  $('#shortening').hidden=step!=='Sarcómero'
  $('#shortening input').oninput=()=>build(step)
  controls.target.set(0,0,0)
  camera.position.set(6,3,Math.max(11,13/camera.aspect))
  controls.update()
  for(const mat of mats.values())mat.dispose()
  mats.clear();build(step)
  $('#legend').replaceChildren(...[...mats.keys()].map(s=>button(s,()=>info(s))))
  info(step)
 }
 let start
 canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
 canvas.onpointerup=e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
  const hits=ray.intersectObjects(group.children)
  const hit=hits.find(h=>!h.object.material.transparent)||hits[0]
  if(hit)info(hit.object.name)
 }
 resize();showScale(steps[0])
 modal.addEventListener('close',()=>{
  observer.disconnect();controls.dispose()
  for(const asset of [ball,tube,shell,...mats.values(),renderer])asset.dispose()
 },{once:true})
}
