// The last rendered state is kept separately from the edits awaiting a redraw.
let hiddenMeshes=[],undoAtlas=[],redoAtlas=[],lastView=null,restoringView=null
function captureView(){
 return {activeReparo,layers:[...layers],zone,organ,hiddenStructures:[...hiddenStructures],hiddenMeshes:[...hiddenMeshes],
  splitView,alone,sidePart,piece,selectedMesh,female:!!u.female}
}
function poseForView(){
 if(!$('#body3')?.dataset.meshes||$('#viewer')?.classList.contains('inside')||bpSurfaces[alone])return null
 return window.cameraPose?.()
}
function snapshotView(){
 if(lastView){
  const pose=poseForView()
  if(pose)lastView.pose=pose
 }
}
function rememberView(){
 if(!restoringView&&lastView){
  snapshotView()
  undoAtlas.push(lastView)
  if(undoAtlas.length>50)undoAtlas.shift()
  redoAtlas=[]
 }
 lastView=captureView()
 const pose=restoringView?.pose
 restoringView=null
 updateUndo()
 return pose
}
function updateUndo(){
 if(!$('#undo3'))return
 $('#undo3').disabled=!undoAtlas.length&&currentMicroPath.length<3
 $('#redo3').disabled=!redoAtlas.length||currentMicroPath.length>2
}
function historyMove(forward=false){
 if(currentMicroPath.length>2)return visitMicro(currentMicroPath.at(-2))
 const source=forward?redoAtlas:undoAtlas
 if(!source.length)return
 snapshotView()
 ;(forward?undoAtlas:redoAtlas).push(lastView)
 const target=source.pop()
 restoringView=target
 if(organ===target.organ&&zone===target.zone&&!!u.female===target.female){applyView();return drawAtlas()}
 u.female=target.female;save()
 return atlas(null,target.organ,target.zone)
}
function applyView(){
 const t=restoringView
 activeReparo=t.activeReparo;layers=t.layers.slice();hiddenStructures=t.hiddenStructures.slice();hiddenMeshes=t.hiddenMeshes.slice()
 splitView=t.splitView;alone=t.alone;sidePart=t.sidePart;piece=t.piece;selectedMesh=t.selectedMesh
}
function sideParts(i){return parts.filter(p=>p.c===i&&(p.sd==='I'||p.sd==='D'))}
function askHide(i){
 if(hiddenStructures.includes(i))return mask([i])
 const pair=sideParts(i)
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
function recordAtlasPose(pose){
 if(!pose||!lastView||restoringView)return
 const next=poseForView()
 if(!next||!next.some((v,i)=>Math.abs(v-pose[i])>1e-7))return
 undoAtlas.push({...lastView,pose})
 if(undoAtlas.length>50)undoAtlas.shift()
 redoAtlas=[]
 updateUndo()
}
