import {surface} from "./surface.js"
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const materials=new WeakMap()
const parts=new Map(ANAT_DATA.parts.map(p=>[p.id,p])),cache={}
let linkOverlay,removeWheel,liveSignature,frameRequest,pins,controlsEnabled=true,renderer,controls,cam,scene,root,host,observer,run=0,paint
function model(key){
 if(!cache[key])cache[key]=loader.loadAsync('models/'+key+'.glb').then(g=>{
  const result=[]
  g.scene.updateMatrixWorld()
  g.scene.traverse(o=>{
   if(!o.isMesh)return
   let parent=o
   if(key==='Osteology'||key==='OrganRefs'){
    const [,id,sd]=/^Bone(\d+)([DI]?)$/.exec(o.name)
    const ref=ANAT_DATA.parts.find(p=>p.c===+id&&(p.sd||'')===sd)
    if(!ref)throw Error(o.name)
    parts.set(key+':'+o.name,ref)
   }
   while(parent&&!parts.has(parent.name)&&!parts.has(key+":"+parent.name))parent=parent.parent
   if(!parent)throw Error('Pieza sin referencia')
   const part=parts.get(key+":"+parent.name)||parts.get(parent.name)
   if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
   const m=new T.Mesh(o.geometry,new T.MeshStandardMaterial({roughness:.81,side:T.DoubleSide}))
   if(part.c===614){
    // Welded skin has smooth normals and is always opaque in the atlas.
    m.material.roughness=.76
   }else surface(m,ANAT_DATA.concepts[part.c].s)
   materials.set(m,{detail:m.material})
   m.userData=part
   m.applyMatrix4(o.matrixWorld)
   // The HRA skin is centered at the trunk. Atlas coordinates start at the feet.
   if(part.c===614)m.position.add(new T.Vector3(.004,.770,.139))
   result.push(m)
  })
  return result
 }).catch(e=>{delete cache[key];throw e})
 return cache[key]
}
function clear(){
 if(linkOverlay){
  for(const line of linkOverlay.children){line.geometry.dispose();line.material.dispose()}
  linkOverlay=null
 }
 removeWheel?.();removeWheel=null
 liveSignature=null;cancelAnimationFrame(frameRequest);frameRequest=0
 stopMicro?.();stopMicro=null
 run++
 pins?.remove();pins=null
 observer?.disconnect()
 controls?.dispose()
 if(renderer)renderer.domElement.remove()
 root?.clear()
}
window.clearScene=clear
window.drawBody=async(el,{links=[],linkSide=null,inferior=false,layers=['esq'],ids,highlight,hit,angle=0,focus,close=false,hero=false,female=false,split=false,hidden=[],excluded=[],pose=null,onlyPart=null,skinHit=null,preserve=false,slots=null,solved=false}={})=>{
 // Only the outer surface and eyes can be seen through an intact skin.
 const covered=el.id==='body3'&&!split&&!onlyPart&&layers.length>1&&ids?.includes(female?614:455)&&layers.includes('teg')
 let effective=covered&&female?['teg']:covered?layers.filter(k=>k==='teg'||k==='vision'):layers
 if(ids&&!ids.some(i=>ANAT_DATA.concepts[i].s==='teg'))effective=effective.filter(k=>k!=='teg')
 if(onlyPart&&layers.length>1){
  const system=ANAT_DATA.concepts[parts.get(onlyPart)?.c]?.s
  if(layers.includes(system)&&ANAT_DATA.systems.some(s=>s.k===system))effective=[system]
 }
 if(covered&&female&&layers.includes('rep'))effective.push('Regions21')
 if(covered)ids=ids.filter(i=>(effective.includes(ANAT_DATA.concepts[i].s)&&(!female||i===614||skinAppendages.includes(i)))||(female&&vulva21.includes(i)&&skinAppendages.includes(i)))
 const signature=covered?JSON.stringify([female,effective,ids,excluded,highlight]):null
 if(signature&&signature===liveSignature&&host===el&&el.dataset.meshes&&(preserve||pose)){
  if(pose)window.restoreCamera(pose)
  return
 }
 const saved=preserve&&host===el&&controls&&cam&&root?{
  eye:cam.position.clone().sub(root.position),target:controls.target.clone().sub(root.position),
  pan:controls.mouseButtons.LEFT===T.MOUSE.PAN
 }:null
 clear()
 const token=run
 host=el
 delete el.dataset.meshes;el.innerHTML='<span class="loading"></span>'
 try{
  const overview=covered&&female
  const keys=filesFor(effective,female).filter(k=>{
   if(female&&k==='teg')return false
   if(k==='fem'&&ids&&!ids.includes(614))return false
   if(k==='Orbit'&&covered)return false
   if(k==='Mammary'&&ids&&!ids.some(i=>mammaryIds.includes(i)||breastPlanes.includes(i)))return false
   if(k==='LongHair'&&ids&&!ids.includes(432))return false
   return true
  }).map(k=>overview&&k==='fem'?'SkinPreview':k)
  const groups=await Promise.all(keys.map(model))
  // Replace alternate source meshes before raycasting so one structure has one target.
  const replacementIds=new Set(groups.flatMap((meshes,i)=>['Muscles22','MusclesF22','IleumF','Regions21','Regions20','ThighM','Thorax18','Plexus18','JointBones'].includes(keys[i])?meshes.map(m=>m.userData.id):[]))
  for(let i=0;i<keys.length;i++){
   if(['HeadVisceral','Cricoid','Thyroid18','Cardio','dig','Visceral','res','mus','Nerv','pns','Plexus','ExtraCardio','Vessels18','esq'].includes(keys[i]))groups[i]=groups[i].filter(m=>!replacementIds.has(m.userData.id))
   if(keys[i]==='car'&&keys.includes('VascularRoutes'))groups[i]=groups[i].filter(m=>!routeSources[m.userData.id])
   if(keys[i]==='mus'&&keys.includes('ChestF'))groups[i]=groups[i].filter(m=>![68,467,18,348].includes(m.userData.c))
  }
  if(token!==run||!el.isConnected)return
  renderer??=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(devicePixelRatio,hero?1.15:el.id==="stage"?1.6:2))
  scene=new T.Scene()
  root=new T.Group()
  scene.add(root,new T.HemisphereLight(0xfff8f0,0xa2b7c5,1.8))
  const sun=new T.DirectionalLight(0xfff9ee,2.05)
  sun.position.set(2,4,3)
  scene.add(sun)
  const rim=new T.DirectionalLight(0xe0fbff,1.45)
  rim.position.set(-3,1,-2)
  scene.add(rim)
  const box=new T.Box3()
  const allowed=ids&&new Set(ids)
  const objects=groups.flat().filter(m=>(allowed?allowed.has(m.userData.c):layers.includes(ANAT_DATA.concepts[m.userData.c].s))&&!excluded.includes(m.userData.id)&&!hidden.includes(m.userData.c)&&(!onlyPart||m.userData.id===onlyPart)).map(o=>{
   // Only the separated layout mutates the source transform.
   o.material=materials.get(o)?.detail||o.material
   const mesh=split?o.clone():o
   if(split)sourceMeshes.set(mesh,o)
   mesh.visible=true
   return mesh
  })

  if(split){
   const visible=slots||[...new Set(objects.map(o=>o.userData.c))]
   const byConcept=new Map()
   for(const mesh of objects){
    const id=mesh.userData.c
    if(!byConcept.has(id))byConcept.set(id,[])
    byConcept.get(id).push(mesh)
   }
   const columns=Math.ceil(Math.sqrt(visible.length))
   visible.forEach((id,i)=>{
    const meshes=byConcept.get(id)||[]
    if(!meshes.length)return
    const bounds=new T.Box3()
    meshes.forEach(o=>bounds.expandByObject(o,true))
    const offset=bounds.getCenter(new T.Vector3()).negate()
    const size=bounds.getSize(new T.Vector3())
    const scale=.82/Math.max(size.x,size.y,size.z,.001)
    for(const o of meshes){
     o.position.add(offset).multiplyScalar(scale).add(new T.Vector3(i%columns,-Math.floor(i/columns),0))
     o.scale.multiplyScalar(scale)
    }
   })
  }
  for(const m of objects){
   root.add(m)
   if(focus==null||focus===m.userData.c)box.expandByObject(m)
  }
  if(links.length){
   linkOverlay=new T.Group()
   for(const [a,b,start,end] of links){
    if(![a,b].every(c=>objects.some(m=>m.userData.c===c&&m.userData.sd===linkSide)))continue
    const xyz=[start,end].map(([x,y,z])=>new T.Vector3(linkSide==='D'?-x:x,y,z).multiplyScalar(.001))
    const len=xyz[0].distanceTo(xyz[1])
    const line=new T.Line(new T.BufferGeometry().setFromPoints(xyz),new T.LineDashedMaterial({color:0x10afab,dashSize:len/12,gapSize:len/18}))
    line.computeLineDistances()
    linkOverlay.add(line)
   }
   root.add(linkOverlay)
  }
  if(box.isEmpty())throw Error('Selección vacía')
  const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
  root.position.copy(center).negate()
  cam=new T.PerspectiveCamera(29,1,.00002,150)
  const canvas=renderer.domElement
  el.replaceChildren(canvas)
  const nodes=objects.filter(o=>o.userData.id.startsWith('ZA')&&ANAT_DATA.concepts[o.userData.c].s==='lin')
  const anchors=[]
  let buildPins
  const surface=objects.find(o=>[455,614].includes(o.userData.c))
  // The intact opaque skin occludes internal layers. Avoid drawing vessels through the skin.
  if(surface&&!split&&layers.length>1){
   for(const o of objects)o.visible=["teg","vision"].includes(ANAT_DATA.concepts[o.userData.c].s)
  }
  if((nodes.length||surface&&skinHit)&&hit){
   controlsEnabled=layers.length===1
   pins=document.createElement('div')
   pins.className='atlasPins'
   el.append(pins)
   buildPins=()=>{
    if(anchors.length)return
    if(surface&&skinHit){
     root.updateMatrixWorld(true)
     const bounds=new T.Box3().setFromObject(surface,true)
     const h=bounds.max.y-bounds.min.y,mid=bounds.getCenter(new T.Vector3())
     for(const [name,mx,my,fx,fy,side=1] of skinTargets){
      const id=regionIds[name]
      const x=mid.x+h*(female?fx:mx),y=bounds.min.y+h*(female?fy:my)
      const ray=new T.Raycaster(new T.Vector3(x,y,side*2),new T.Vector3(0,0,-side))
      const contact=ray.intersectObject(surface,false)[0]
      if(!contact)continue
      const dot=document.createElement('button')
      dot.type='button';dot.title=ANAT_DATA.concepts[id].n
      dot.setAttribute('aria-label',dot.title)
      dot.onclick=()=>skinHit(id)
      anchors.push({point:contact.point,dot,side});pins.append(dot)
     }
    }
    root.updateMatrixWorld(true)
    for(const obj of nodes){
     const dot=document.createElement('button'),info=obj.userData
     dot.type='button'
     dot.title=ANAT_DATA.concepts[info.c].n
     dot.setAttribute('aria-label',dot.title)
     dot.onclick=()=>{if(controlsEnabled)hit(info)}
     pins.append(dot)
     const point=new T.Box3().setFromObject(obj,true).getCenter(new T.Vector3())
     anchors.push({dot,point})
    }
   }
   if(controlsEnabled)buildPins()
  }
  const measures=[]
  let measuring=false,output
  if(!hero&&!split&&el.id==='body3'&&hit){
   const button=document.createElement('button')
   button.className='measureButton'
   button.textContent='Medir'
   output=document.createElement('span')
   output.className='measureResult'
   output.hidden=true
   button.onclick=()=>{
    measuring=!measuring
    measures.splice(0).forEach(m=>m.pin.remove())
    button.textContent=measuring?'Salir de medición':'Medir'
    output.hidden=!measuring
    output.textContent='Toca dos puntos de la superficie'
   }
   el.append(button,output)
  }
  function measure(point){
   if(measures.length===2)measures.splice(0).forEach(m=>m.pin.remove())
   const pin=document.createElement('span')
   pin.className='distancePin'
   pin.textContent=measures.length?'B':'A'
   el.append(pin)
   measures.push({point,pin})
   output.textContent=measures.length===1?'Toca el segundo punto':(1000*point.distanceTo(measures[0].point)).toFixed(1)+' mm · distancia recta en el modelo'
   render()
  }
  let pointer
  if(output){
   const ruler=document.createElement('small')
   ruler.className='scaleBar'
   el.append(ruler)
   pointer=null
  }
  const render=()=>{
   if(token!==run||frameRequest)return
   frameRequest=requestAnimationFrame(()=>{frameRequest=0;drawFrame()})
  }
  // Keep original geometry and raycasting. Skip procedural grain below its visible scale.
  let simplified=false
  const drawFrame=()=>{
   const overviewLight=objects.length>150&&!split&&el.id==='body3'&&cam.position.distanceTo(controls.target)>1.45
   if(simplified!==overviewLight){
    simplified=overviewLight
    for(const m of objects){
     const entry=materials.get(m)
     if(!entry)continue
     const next=overviewLight?(entry.fast??=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:entry.detail.vertexColors})):entry.detail
     next.color.copy(m.material.color)
     next.emissive.copy(m.material.emissive)
     m.material=next
    }
   }
   cam.near=Math.max(.00001,cam.position.distanceTo(controls.target)*.012)
   cam.updateProjectionMatrix()
   renderer.render(scene,cam)
   const ruler=el.querySelector('.scaleBar')
   if(ruler){
    const mm=2000*cam.position.distanceTo(controls.target)*Math.tan(cam.fov*Math.PI/360)/Math.max(1,el.clientHeight)
    const unit=10**Math.floor(Math.log10(mm*76))
    const span=[5,2,1].find(v=>v*unit<=mm*76)*unit
    ruler.style.width=span/mm+'px'
    ruler.textContent=Number(span.toPrecision(3))+' mm'
    ruler.title='Escala del modelo en el plano de enfoque'
   }
   for(const {point,pin} of measures){
    const q=point.clone().project(cam)
    pin.style.left=(q.x+1)*50+'%';pin.style.top=(1-q.y)*50+'%'
    pin.hidden=q.z>1||q.z< -1
   }
   if(pointer){
    const v=pointer.pos.clone().project(cam)
    pointer.el.style.left=(v.x+1)*50+'%'
    pointer.el.style.top=(1-v.y)*50+'%'
    pointer.el.hidden=v.z>1||v.z< -1||cam.position.clone().sub(pointer.pos).dot(pointer.dir)<=0
   }
   if(pins){
    pins.hidden=!controlsEnabled
    if(!controlsEnabled)return
    for(const {dot,point,side} of anchors){
     const p=point.clone().project(cam)
     dot.hidden=!!side&&(cam.position.z-controls.target.z)*side<0||p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1
     dot.style.left=(p.x+1)*50+'%';dot.style.top=(1-p.y)*50+'%'
    }
   }
  }
  window.markerMode=enabled=>{controlsEnabled=enabled;if(enabled)buildPins?.();render()}
  controls=new OrbitControls(cam,canvas)
  controls.enablePan=!hero
  controls.screenSpacePanning=true
  controls.zoomToCursor=!hero
  window.panMode=enabled=>{
   controls.mouseButtons.LEFT=enabled?T.MOUSE.PAN:T.MOUSE.ROTATE
   controls.touches.ONE=enabled?T.TOUCH.PAN:T.TOUCH.ROTATE
   canvas.style.cursor=enabled?'move':'grab'
  }
  window.panMode(saved?.pan)
  controls.enableZoom=!hero
  controls.minDistance=.00015
  controls.zoomSpeed=1.35
  controls.panSpeed=1.3
  controls.maxDistance=100
  controls.addEventListener('change',render)
  // Reduce fragment work only during navigation. Restore crisp edges after the gesture.
  if(objects.length>150||overview||el.id==="stage"){
   const fullRatio=renderer.getPixelRatio()
   let timer
   controls.addEventListener('start',()=>{
    clearTimeout(timer)
    if(renderer.getPixelRatio()>.86)renderer.setPixelRatio(.85)
   })
   controls.addEventListener('end',()=>{
    timer=setTimeout(()=>{
     if(token!==run)return
     renderer.setPixelRatio(fullRatio)
     render()
    },140)
   })
  }
  function frame(){
   const w=el.clientWidth,h=el.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   cam.aspect=w/h
   const depth=size.z*Math.abs(Math.cos(angle))+size.x*Math.abs(Math.sin(angle))
   const width=size.x*Math.abs(Math.cos(angle))+size.z*Math.abs(Math.sin(angle))
   const distance=(Math.max(size.y,width/cam.aspect)*2.18+depth*.55)*(close?.64:1)
   cam.position.set(Math.sin(angle)*distance,0,Math.cos(angle)*distance)
   controls.target.set(0,close?size.y*.17:0,0)
   cam.position.y=controls.target.y
   if(inferior)cam.position.set(0,-Math.max(size.x/cam.aspect,size.z)*2.25,-.0001)
   cam.updateProjectionMatrix()
   controls.update()
   render()
  }
  paint=(id,mesh)=>{
   for(const m of objects){
    const active=(ids?.length!==1||solved||!preserve&&el.id!=="body3")&&m.userData.c===id&&(!mesh||mesh===m.userData.id)
    m.material.color.set(active?solved?"#13b55a":(document.body.classList.contains('contrast')?'#ffb812':'#00aada'):m.userData.col)
    m.material.emissive.set(active?'#174442':'#000000')
    m.material.transparent=focus!=null&&m.userData.c!==focus&&!(el.id==='body3'&&m.userData.c===614)
    m.material.opacity=m.material.transparent?.12:1
    m.material.depthWrite=!m.material.transparent
   }
   render()
  }
  frame()
  if(pose){
   cam.position.fromArray(pose).add(root.position)
   controls.target.fromArray(pose,3).add(root.position)
   controls.update()
  }else if(saved){
   cam.position.copy(saved.eye).add(root.position)
   controls.target.copy(saved.target).add(root.position)
   controls.update()
  }
  window.cameraPose=()=>[...cam.position.clone().sub(root.position).toArray(),...controls.target.clone().sub(root.position).toArray()]
  window.restoreCamera=values=>{
   if(window.cameraPose().every((v,i)=>Math.abs(v-values[i])<1e-8))return
   cam.position.fromArray(values).add(root.position)
   controls.target.fromArray(values,3).add(root.position)
   controls.update();render()
  }
  let initialPose,wheel=false
  const markWheel=()=>{wheel=true}
  canvas.addEventListener("wheel",markWheel,{capture:true})
  removeWheel=()=>canvas.removeEventListener("wheel",markWheel,true)
  if(!hero){
   controls.addEventListener("start",()=>initialPose=window.cameraPose())
   controls.addEventListener("end",()=>{window.recordAtlasPose?.(initialPose,wheel);wheel=false})
  }
  paint(highlight)
  // Sample rays toward actual target vertices. Only intervening surfaces fade.
  let opacityMode='auto',depthTimer
  function reveal(){
   if(token!==run||focus==null||split||el.id==='body3')return
   root.updateMatrixWorld(true)
   const targets=objects.filter(o=>o.userData.c===focus)
   const others=objects.filter(o=>o.userData.c!==focus&&o.visible)
   const blockers=new Map()
   if(opacityMode==='auto'&&targets.length&&others.length){
    const ray=new T.Raycaster(),point=new T.Vector3()
    for(const target of targets.slice(0,4)){
     const attr=target.geometry.attributes.position
     for(let k=0;k<7;k++){
      point.fromBufferAttribute(attr,Math.floor(attr.count*(k+.5)/7)).applyMatrix4(target.matrixWorld)
      ray.set(cam.position,point.sub(cam.position).normalize())
      ray.far=Infinity
      const front=ray.intersectObject(target,false)[0]
      if(!front)continue
      ray.far=front.distance-.00005
      const hits=new Set(ray.intersectObjects(others,false).map(h=>h.object))
      for(const o of hits)blockers.set(o,Math.min(blockers.get(o)??1,hits.size>2?.075:.22))
     }
    }
   }
   for(const o of others){
    const mat=o.material,alpha=opacityMode==='auto'?blockers.get(o)??1:Number(opacityMode)
    const blend=alpha<1
    if(mat.transparent!==blend)mat.needsUpdate=true
    mat.transparent=blend;mat.opacity=alpha;mat.depthWrite=!blend
   }
   render()
  }
  window.layerOpacity=value=>{opacityMode=value;reveal()}
  if(focus!=null&&el.id!=='body3'){
   reveal()
   controls.addEventListener('change',()=>{
    clearTimeout(depthTimer)
    if(opacityMode==='auto')depthTimer=setTimeout(reveal,160)
   })
  }
  observer=new ResizeObserver(()=>{
   const w=el.clientWidth,h=el.clientHeight
   if(!w||!h||renderer.getSize(new T.Vector2()).equals(new T.Vector2(w,h)))return
   renderer.setSize(w,h,false)
   const aspect=w/h
   if(aspect<cam.aspect)cam.position.sub(controls.target).multiplyScalar(cam.aspect/aspect).add(controls.target)
   cam.aspect=aspect;cam.updateProjectionMatrix();render()
  })
  observer.observe(el)
  window.lessonOrbit26=(yaw,pitch)=>{
   const offset=new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target))
   offset.theta+=yaw
   offset.phi+=pitch
   offset.makeSafe()
   cam.position.setFromSpherical(offset).add(controls.target)
   controls.update();render()
  }
  window.turnBody=angle=>{
   const d=cam.position.distanceTo(controls.target)
   cam.position.set(Math.sin(angle)*d,0,Math.cos(angle)*d).add(controls.target)
   controls.update();render()
  }
  window.centerPiece=(id,mesh)=>{
   const bounds=new T.Box3()
   objects.filter(o=>o.userData.c===id&&(!mesh||o.userData.id===mesh)).forEach(o=>bounds.expandByObject(o,true))
   if(bounds.isEmpty())return
   const dir=cam.position.clone().sub(controls.target).normalize()
   bounds.getCenter(controls.target)
   const v=bounds.getSize(new T.Vector3())
   cam.position.copy(controls.target).addScaledVector(dir,Math.max(Math.hypot(v.x,v.z)/cam.aspect,v.y,v.z)*2.5)
   controls.update();render()
  }
  // Landmarks are surface references, not boundaries of segmented bones.
  window.focusLandmark=(id,sd,row)=>{
   const obj=objects.find(o=>o.userData.c===id&&(o.userData.sd||'')===sd)
   if(!obj)return
   const [position,direction]=row.points[sd]
   root.updateMatrixWorld(true)
   const target=new T.Vector3(...position).add(root.position)
   const dir=new T.Vector3(...direction).normalize()
   const vertex=new T.Vector3()
   const vertices=o=>o.geometry.attributes.position
   const nearest=(o,q)=>{
    let best=Infinity,result=new T.Vector3()
    for(let i=0;i<vertices(o).count;i++){
     vertex.fromBufferAttribute(vertices(o),i).applyMatrix4(o.matrixWorld)
     const d=vertex.distanceToSquared(q)
     if(d<best){best=d;result.copy(vertex)}
    }
    return result
   }
   if(row.other){
    const adjacent=objects.find(o=>o!==obj&&o.userData.c===row.other)
    if(!adjacent)return
    let a=nearest(obj,target),b=nearest(adjacent,a)
    for(let n=0;n<3;n++){a=nearest(obj,b);b=nearest(adjacent,a)}
    target.lerpVectors(a,b,.5)
    adjacent.material.color.set('#a9c9d1')
   }else if(row.manual&&!row.opening)target.copy(nearest(obj,target))
   const mark=document.createElement('span')
   mark.className='boneTarget'
   if(el.id!=='studyBody')mark.title=row.name
   el.append(mark)
   pointer={pos:target,el:mark,dir}
   const size=new T.Box3().setFromObject(obj,true).getSize(new T.Vector3())
   const d=T.MathUtils.clamp(size.length()*.91,.045,.32)
   const aim=()=>{
    controls.target.copy(target)
    cam.position.copy(target).addScaledVector(dir,d)
    controls.update();render()
   }
   window.returnToLandmark=aim
   aim()
  }
  let down
  canvas.onpointerdown=e=>down=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null
  canvas.onpointercancel=()=>down=null
  canvas.onpointermove=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)down=null}
  canvas.onpointerup=e=>{
   if(controls.mouseButtons.LEFT===T.MOUSE.PAN||!hit||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
   const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   if(measuring){
    ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam)
    const selected=ray.intersectObjects(objects.filter(o=>o.visible),false)[0]
    if(selected)measure(selected.point)
    return
   }
   const hits=new Map()
   // Cull by a world-space sphere once per gesture before testing nearby pixels.
   const candidates=objects.length<120?objects:objects.filter(o=>{
    if(!o.visible)return false
    const g=o.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    const b=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
    b.radius+=32*cam.position.distanceTo(b.center)*Math.tan(cam.fov*Math.PI/360)/r.height
    ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam)
    return ray.ray.intersectsSphere(b)
   })
   const sample=(x,y)=>{
    ray.setFromCamera({x:(e.clientX+x-r.left)*2/r.width-1,y:1-(e.clientY+y-r.top)*2/r.height},cam)
    for(const {object:o} of ray.intersectObjects(candidates,false)){
     if(!o.visible||o.material.opacity<.3&&el.id==='studyBody')continue
     if(!hits.has(o.userData.id))hits.set(o.userData.id,o.userData)
     if(!skinHit)break
    }
   }
   sample(0,0)
   if(!hits.size&&skinHit){
    for(const d of [4,9,15]){
     for(let j=0;j<8;j++)sample(d*Math.cos(j*Math.PI/4),d*Math.sin(j*Math.PI/4))
     if(hits.size)break
    }
   }
   const [first,...rest]=hits.values()
   if(first)hit(first,rest)
  }
  liveSignature=signature
  el.dataset.meshes=objects.length
  if(el.id==="studyBody"||el.id==="stage")el.studyIds=[...new Set(objects.map(o=>o.userData.c))]
  const visual=objects.find(o=>o.userData.c===extraIds.Sclera)
  if(surface&&visual){
   const skinBox=new T.Box3().setFromObject(surface)
   const center=new T.Box3().setFromObject(visual).getCenter(new T.Vector3())
   el.dataset.eyeHeight=((center.y-skinBox.min.y)/(skinBox.max.y-skinBox.min.y)).toFixed(4)
  }else delete el.dataset.eyeHeight
  el.dataset.skinOpaque=String(!!surface&&!surface.material.transparent&&surface.material.opacity===1)
  el.dataset.skin=overview?'overview':surface?'full':'none'
  el.dataset.appendages=objects.filter(o=>skinAppendages.includes(o.userData.c)).length
  window.reframe=frame
  window.tint=(...args)=>{liveSignature=null;paint(...args)}
  window.zoom3=f=>{cam.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update();render()}
 }catch(err){
  if(token===run){el.innerHTML='<p>Modelo no disponible. Comprueba WebGL y la descarga de la capa.</p>';console.error(err)}
 }
}

// Exchange the model without allocating another canvas or WebGL context.
let stopMicro
window.microStage=build=>{
 clear()
 host=document.querySelector('#body3')
 delete host.dataset.meshes
 const canvas=renderer.domElement
 canvas.onpointercancel=canvas.onpointermove=canvas.onpointerup=canvas.onpointerdown=null
 host.replaceChildren(canvas)
 root=new T.Group()
 scene.clear()
 const sun=new T.DirectionalLight(0xfff9ee,2.25)
 sun.position.set(3,4,6)
 const edge=new T.DirectionalLight(0xffc498,3.1)
 edge.position.set(-3,2,-3)
 scene.add(root,sun,edge,new T.HemisphereLight(0xfff7f5,0x877389,1.45))
 cam=new T.PerspectiveCamera(34,1,.01,60)
 controls=new OrbitControls(cam,canvas)
 controls.minDistance=.4;controls.maxDistance=35
 const render=()=>{renderer.render(scene,cam);model.project?.(cam)}
 const model=build(T,root,render,renderer)
 const seen=new Set()
 root.traverse(o=>{
  if(!o.isMesh||seen.has(o.material))return
  seen.add(o.material)
  if(!o.material.isMeshStandardMaterial||o.isInstancedMesh)return
  o.material.roughness=.44
  o.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 tissue;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntissue=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader=`varying vec3 tissue;
   float hash9(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float field9(vec2 p){
    vec2 q=floor(p),s=smoothstep(vec2(0.),vec2(1.),fract(p));
    return mix(mix(hash9(q),hash9(q+vec2(1.,0.)),s.x),mix(hash9(q+vec2(0.,1.)),hash9(q+vec2(1.,1.)),s.x),s.y)-.5;
   }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uv9=tissue.xy+vec2(.6,.75)*tissue.z;
   float pore=field9(uv9*135.)*.20+field9(uv9*38.)*.19+field9(uv9*8.)*.29;
   diffuseColor.rgb*=1.+pore;
   `)
  }
 })
 window.centerPiece=()=>window.reframe()
 window.turnBody=a=>{cam.position.set(Math.sin(a)*distance(),0,Math.cos(a)*distance());controls.target.set(0,0,0);controls.update();render()}
 window.panMode=on=>{controls.mouseButtons.LEFT=on?T.MOUSE.PAN:T.MOUSE.ROTATE;controls.touches.ONE=on?T.TOUCH.PAN:T.TOUCH.ROTATE}
 const size=()=>{
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false)
  cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 const distance=()=>Math.max(4.1,4.24/cam.aspect)
 window.reframe=()=>{
  controls.target.set(0,0,0)
  cam.position.set(0,0,distance())
  controls.update();render()
 }
 window.zoom3=f=>{cam.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update();render()}
 size();reframe()
 controls.addEventListener('change',render)
 observer=new ResizeObserver(()=>{size();render()})
 observer.observe(host)
 let frame,down
 window.focusAtom=(point,radius)=>{
  cancelAnimationFrame(frame)
  const start=performance.now(),eye=cam.position.clone(),target=controls.target.clone()
  const finish=eye.clone().sub(point).setLength(Math.max(radius,.41)).add(point)
  function move(now){
   const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/620)
   const k=t*t*(3-2*t)
   cam.position.lerpVectors(eye,finish,k)
   controls.target.lerpVectors(target,point,k)
   controls.update();render()
   if(t<1)frame=requestAnimationFrame(move)
  }
  frame=requestAnimationFrame(move)
 }
 const started=performance.now()
 function enter(now){
  const t=Math.max(0,1-(now-started)/720)
  cam.position.z=distance()*Math.pow(2.3,t*t*(2-t))
  controls.update();render()
  if(t)frame=requestAnimationFrame(enter)
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)enter(started)
 canvas.onpointerdown=e=>{cancelAnimationFrame(frame);down=e.isPrimary?[e.clientX,e.clientY]:null}
 canvas.onpointerup=e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
  const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam)
  let hits=ray.intersectObject(root).filter(h=>h.object.visible&&h.object.parent.visible)
  if(window.currentMicroNodeId==='synapse'&&!hits.some(h=>h.object.userData.key)){
   for(const [x,y] of [[7,0],[-7,0],[0,7],[0,-7],[9,9],[-9,-9],[9,-9],[-9,9]]){
    ray.setFromCamera({x:2*(e.clientX+x-rect.left)/rect.width-1,y:1-2*(e.clientY+y-rect.top)/rect.height},cam)
    const nearby=ray.intersectObject(root)
    if(nearby.some(h=>h.object.userData.key)){hits=nearby;break}
   }
  }
  if(!hits.length||controls.mouseButtons.LEFT===T.MOUSE.PAN)return
  const point=100*(e.clientX-rect.left)/rect.width+'% '+100*(e.clientY-rect.top)/rect.height+'%'
  model.pick(hits.map(hit=>hit.object.userData.key).filter(Boolean),point,hits)
 }
 stopMicro=()=>{
  cancelAnimationFrame(frame)
  model.dispose?.()
  const resources=new Set()
  root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh){resources.add(o.geometry);resources.add(o.material)}})
  resources.forEach(o=>o.dispose())
  canvas.onpointerdown=canvas.onpointerup=null
 }
}

// Approach the actual hit in world space before exchanging scales.
window.approachSurface=async point=>{
 if(!cam||!root||!controls||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const camera=cam,orbit=controls,start=performance.now(),from=cam.position.clone()
 const [x,y]=(point||'50% 50%').split(' ').map(parseFloat)
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(x/50-1,1-y/50),camera)
 const destination=ray.intersectObject(root,true).find(h=>h.object.isMesh&&h.object.visible&&h.object.parent.visible)?.point||orbit.target.clone()
 const target=orbit.target.clone()
 while(camera===cam&&orbit===controls){
  const t=Math.min(1,(performance.now()-start)/650)
  const progress=t*t*(2-t)
  camera.position.lerpVectors(from,destination,1-Math.pow(.08,progress))
  orbit.target.lerpVectors(target,destination,progress)
  camera.lookAt(orbit.target)
  renderer.render(scene,camera)
  if(t>=1){
   // Preserve the final approach frame for a short dissolve over the new scene.
   const still=document.createElement('canvas')
   const source=renderer.domElement
   still.width=source.width;still.height=source.height
   still.getContext('2d')?.drawImage(source,0,0)
   return still
  }
  await new Promise(requestAnimationFrame)
 }
}

// Measure the selected original mesh, never the exploded display transform.
const sourceMeshes=new WeakMap()
window.atlasBounds=id=>{
 const view=root?.children.find(m=>m.userData.id===id&&m.visible)
 if(!view)return null
 const source=sourceMeshes.get(view)||view
 source.updateMatrix()
 const p=source.geometry.getAttribute('position'),box=new T.Box3(),v=new T.Vector3()
 for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(source.matrix))
 return box.getSize(v).multiplyScalar(1000).toArray()
}
