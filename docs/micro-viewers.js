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
function ProteinViewer({oval},id){
 for(const s of [-1,1]){
  for(let j=0;j<34;j++){
   const a=j*.49,r=id==='actin'?.112:.048
   oval(null,id==='actin'?pink:purple,j*.056-.98,s*r*Math.sin(a),s*r*Math.cos(a),r,r,r)
  }
  if(id==='myosin'){
   oval(null,purple,.88,s*.14,0,.23,.06,.07).rotation.z=s*.84
   oval(null,0xa765e8,.75,s*.34,0,.21,.13,.13).rotation.z=-s*.35
  }
 }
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
function MicroExplorer(node){
 window.microStage((T,root,render)=>{
  const g=shapes(T,root)
  const detail=landscape(g,node,render)
  if(detail)return detail
  if(node.id==='sarcomere')return SarcomereViewer(g,render)
  if(node.level===2)TissueViewer(g,node.id)
  if(node.id==="osteocyte")CellViewer(g,{mitochondriaCount:6,color:0x519caa})
  if(node.id==="cardiomyocyte")CellViewer(g,{cardiac:node.id==='cardiomyocyte',mitochondriaCount:node.id==='osteocyte'?6:14,color:node.id==='osteocyte'?0x519caa:red})
  if(node.level===5)ProteinViewer(g,node.id)
  return {pick(keys,point){const key=keys.find(k=>node.childrenIds.includes(k))||node.childrenIds[0];if(key)visitMicro(key,point)}}
 })
}
Object.assign(window,{MicroExplorer,CellViewer,TissueViewer,SarcomereViewer})
})()
