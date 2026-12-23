// Snapshots belong to completed user actions, never to intermediate scene mounts.
let hiddenMeshes=[],undoAtlas=[],redoAtlas=[],lastView=null,restoringView=null
let wheelGroup=0
function captureView(){
 return {activeReparo,layers:[...layers],zone,organ,hiddenStructures:[...hiddenStructures],hiddenMeshes:[...hiddenMeshes],
  splitView,alone,sidePart,piece,selectedMesh,female:!!u.female}
}
function poseForView(){
 if(!$('#body3')?.dataset.meshes||$('#viewer')?.classList.contains('inside')||bpSurfaces[alone])return null
 return window.cameraPose?.()
}
function snapshotView(){
 const pose=poseForView()
 if(lastView&&pose)lastView={...lastView,pose}
}
function sameView(a,b){
 const {pose:x,...left}=a,{pose:y,...right}=b
 return JSON.stringify(left)===JSON.stringify(right)
}
function pushUndo(view){
 undoAtlas.push(view)
 if(undoAtlas.length>50)undoAtlas.shift()
 redoAtlas=[]
 wheelGroup=0
}
function rememberView(){
 const next=captureView()
 if(!restoringView&&lastView){
  snapshotView()
  if(!sameView(lastView,next))pushUndo(lastView)
 }
 const pose=restoringView?.pose
 lastView={...next,pose}
 restoringView=null
 updateUndo()
 return pose
}
function updateUndo(){
 if(!$('#undo3'))return
 $('#undo3').disabled=!undoAtlas.length&&!lastView?.path
 $('#redo3').disabled=!redoAtlas.length
}
async function historyMove(forward=false){
 const source=forward?redoAtlas:undoAtlas
 if(!source.length)return
 wheelGroup=0
 snapshotView()
 ;(forward?undoAtlas:redoAtlas).push(lastView)
 const target=source.pop()
 if(target.path){
  lastView=target
  currentMicroPath=target.path.slice(0,-1)
  microMesh=target.selectedMesh
  updateUndo()
  return visitMicro(target.path.at(-1),null,true)
 }
 if(target.pose&&sameView(target,lastView)&&poseForView()){
  lastView=target
  window.restoreCamera(target.pose)
  updateUndo()
  return
 }
 restoringView=target
 if(organ===target.organ&&zone===target.zone&&!!u.female===target.female){applyView();return drawAtlas()}
 u.female=target.female;save()
 return atlas(null,target.organ,target.zone)
}
function recordAtlasPose(pose,wheel=false){
 if(!pose||!lastView||restoringView)return
 const next=poseForView()
 if(!next||!next.some((v,i)=>Math.abs(v-pose[i])>1e-7))return
 const now=performance.now()
 if(!wheel||now-wheelGroup>220||!wheelGroup)pushUndo({...lastView,pose})
 wheelGroup=wheel?now:0
 lastView={...lastView,pose:next}
 updateUndo()
}
function cameraAction(fn){
 const before=poseForView()
 fn()
 recordAtlasPose(before)
}
function applyView(){
 const t=restoringView
 activeReparo=t.activeReparo;layers=t.layers.slice();hiddenStructures=t.hiddenStructures.slice();hiddenMeshes=t.hiddenMeshes.slice()
 splitView=t.splitView;alone=t.alone;sidePart=t.sidePart;piece=t.piece;selectedMesh=t.selectedMesh
}
function sideParts(i){return parts.filter(p=>p.c===i&&(p.sd==='I'||p.sd==='D'))}
function askHide(i){
 if(hiddenStructures.includes(i))return mask([i])
 const pair=sideParts(i).filter(zoneAllows)
 if(!pair.some(p=>p.sd==='D')||!pair.some(p=>p.sd==='I'))return mask([i])
 const chosen=pair.find(p=>p.id===selectedMesh)?.sd
 const options=['D','I'].sort(a=>a===chosen?-1:1).map(sd=>{
  const off=pair.filter(p=>p.sd===sd).every(p=>hiddenMeshes.includes(p.id))
  return btn((off?'Mostrar':'Ocultar')+' lado '+(sd==='I'?'izquierdo':'derecho')+(sd===chosen?' · seleccionado':''),'modal.close();hideSide('+i+',"'+sd+'")',sd===chosen?'primary':'soft')
 })
 popup(nameOf(i),'<p>Elige qué lado modificar.</p><div class="list">'+options.join('')+btn('Ocultar ambos lados','modal.close();mask(['+i+'])')+'</div>')
}
function hideSide(i,sd){
 const ids=sideParts(i).filter(p=>p.sd===sd).map(p=>p.id)
 if(!ids.length)return
 const show=ids.every(id=>hiddenMeshes.includes(id))
 const next=new Set(hiddenMeshes)
 for(const id of ids)if(show)next.delete(id);else next.add(id)
 if(parts.filter(p=>p.c===i).every(p=>next.has(p.id)))return mask([i])
 hiddenMeshes=[...next]
 if(hiddenMeshes.includes(selectedMesh)){selectedMesh=null;piece=null}
 const keep=alone==null
 sidePart=alone=null
 return drawAtlas(keep)
}
function hasSideHidden(i){return sideParts(i).some(p=>hiddenMeshes.includes(p.id))}
