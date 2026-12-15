import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const parts=new Map(ANAT_DATA.parts.map(p=>[p.id,p])),cache={}
let pins,controlsEnabled=true,renderer,controls,cam,scene,root,host,observer,run=0,paint
function model(key){
 if(!cache[key])cache[key]=loader.loadAsync('models/'+key+'.glb').then(g=>{
  const result=[]
  g.scene.updateMatrixWorld()
  g.scene.traverse(o=>{
   if(!o.isMesh)return
   let parent=o
   while(parent&&!parts.has(parent.name)&&!parts.has(key+":"+parent.name))parent=parent.parent
   if(!parent)throw Error('Pieza sin referencia')
   const part=parts.get(key+":"+parent.name)||parts.get(parent.name)
   if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
   const m=new T.Mesh(o.geometry,new T.MeshStandardMaterial({roughness:.81,side:T.DoubleSide}))
   m.userData=part
   m.applyMatrix4(o.matrixWorld)
   result.push(m)
  })
  return result
 }).catch(e=>{delete cache[key];throw e})
 return cache[key]
}
function clear(){
 run++
 pins?.remove();pins=null
 observer?.disconnect()
 controls?.dispose()
 if(renderer)renderer.domElement.remove()
 root?.clear()
}
window.clearScene=clear
window.drawBody=async(el,{layers=['esq'],ids,highlight,hit,angle=0,focus,close=false,hero=false,female=false,split=false,hidden=[],onlyPart=null,skinHit=null}={})=>{
 clear()
 const token=run
 host=el
 delete el.dataset.meshes;el.innerHTML='<span class="loading">Preparando modelo 3D…</span>'
 try{
  const keys=filesFor(layers,female)
  const groups=await Promise.all(keys.map(model))
  if(token!==run||!el.isConnected)return
  renderer??=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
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
  const objects=groups.flat().filter(m=>(ids?ids.includes(m.userData.c):layers.includes(ANAT_DATA.concepts[m.userData.c].s))&&!hidden.includes(m.userData.c)&&(!onlyPart||m.userData.id===onlyPart)).map(o=>o.clone())
  if(split){
   const visible=[...new Set(objects.map(o=>o.userData.c))]
   const columns=Math.ceil(Math.sqrt(visible.length))
   visible.forEach((id,i)=>{
    const meshes=objects.filter(o=>o.userData.c===id)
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
  if(box.isEmpty())throw Error('Selección vacía')
  const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
  root.position.copy(center).negate()
  cam=new T.PerspectiveCamera(29,1,.00002,150)
  const canvas=renderer.domElement
  el.replaceChildren(canvas)
  const nodes=objects.filter(o=>o.userData.id.startsWith('ZA')&&ANAT_DATA.concepts[o.userData.c].s==='lin')
  const anchors=[]
  const surface=objects.find(o=>[455,614].includes(o.userData.c))
  if((nodes.length||surface&&skinHit)&&hit){
   pins=document.createElement('div')
   pins.className='atlasPins'
   el.append(pins)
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
   for(const obj of nodes){
    const dot=document.createElement('button'),info=obj.userData
    dot.type='button'
    dot.title=ANAT_DATA.concepts[info.c].n
    dot.setAttribute('aria-label',dot.title)
    dot.onclick=()=>{if(controlsEnabled)hit(info)}
    pins.append(dot)
    root.updateMatrixWorld(true);const point=new T.Box3().setFromObject(obj,true).getCenter(new T.Vector3())
    anchors.push({dot,point})
   }
  }
  const render=()=>{
   cam.near=Math.max(.00001,cam.position.distanceTo(controls.target)*.012)
   cam.updateProjectionMatrix()
   renderer.render(scene,cam)
   if(pins){
    pins.hidden=!controlsEnabled
    for(const {dot,point,side} of anchors){
     const p=point.clone().project(cam)
     dot.hidden=!!side&&(cam.position.z-controls.target.z)*side<0||p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1
     dot.style.left=(p.x+1)*50+'%';dot.style.top=(1-p.y)*50+'%'
    }
   }
  }
  window.markerMode=enabled=>{controlsEnabled=enabled;render()}
  controls=new OrbitControls(cam,canvas)
  controls.enablePan=!hero
  controls.screenSpacePanning=true
  controls.zoomToCursor=!hero
  window.panMode=enabled=>{
   controls.mouseButtons.LEFT=enabled?T.MOUSE.PAN:T.MOUSE.ROTATE
   controls.touches.ONE=enabled?T.TOUCH.PAN:T.TOUCH.ROTATE
   canvas.style.cursor=enabled?'move':'grab'
  }
  window.panMode(false)
  controls.enableZoom=!hero
  controls.minDistance=.0006
  controls.maxDistance=100
  controls.addEventListener('change',render)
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
   cam.updateProjectionMatrix()
   controls.update()
   render()
  }
  paint=id=>{
   for(const m of objects){
    const active=m.userData.c===id
    m.material.color.set(active?(document.body.classList.contains('contrast')?'#ffb812':'#00baa9'):m.userData.col)
    m.material.emissive.set(active?'#174442':'#000000')
    m.material.transparent=focus!=null&&m.userData.c!==focus
    m.material.opacity=m.material.transparent?.12:1
    m.material.depthWrite=!m.material.transparent
   }
   render()
  }
  frame();paint(highlight)
  observer=new ResizeObserver(()=>{
   const w=el.clientWidth,h=el.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   const aspect=w/h
   if(aspect<cam.aspect)cam.position.sub(controls.target).multiplyScalar(cam.aspect/aspect).add(controls.target)
   cam.aspect=aspect;cam.updateProjectionMatrix();render()
  })
  observer.observe(el)
  window.centerPiece=id=>{
   const bounds=new T.Box3()
   objects.filter(o=>o.userData.c===id).forEach(o=>bounds.expandByObject(o,true))
   if(bounds.isEmpty())return
   const dir=cam.position.clone().sub(controls.target).normalize()
   bounds.getCenter(controls.target)
   const v=bounds.getSize(new T.Vector3())
   cam.position.copy(controls.target).addScaledVector(dir,Math.max(v.x/cam.aspect,v.y,v.z)*2.4)
   controls.update();render()
  }
  let down
  canvas.onpointerdown=e=>down=e.isPrimary?[e.clientX,e.clientY]:null
  canvas.onpointercancel=()=>down=null
  canvas.onpointermove=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)down=null}
  canvas.onpointerup=e=>{
   if(controls.mouseButtons.LEFT===T.MOUSE.PAN||!hit||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
   const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam)
   const obj=ray.intersectObjects(objects,false)[0]?.object
   if(obj)hit(obj.userData)
  }
  el.dataset.meshes=objects.length
  window.reframe=frame
  window.tint=id=>paint(id)
  window.zoom3=f=>{cam.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update();render()}
 }catch(err){
  if(token===run){el.innerHTML='<p>Modelo no disponible. Comprueba WebGL y la descarga de la capa.</p>';console.error(err)}
 }
}
