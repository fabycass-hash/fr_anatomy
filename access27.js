const limits27={route:5,test:3,study:3,timed:3,practice:3}
const labels27={route:'Recorrido',test:'Test',study:'Estudiar',timed:'Evaluación cronometrada',practice:'Práctica y repaso'}
function quota27(key,consume=false){
 if(premium())return true
 const d=today()
 d.sessions??={}
 if((d.sessions[key]||0)>=limits27[key]){
  popup('Límite diario',`<p>${labels27[key]} · ${limits27[key]} de ${limits27[key]} sesiones utilizadas. Vuelve mañana o accede a Premium para continuar.</p>${btn('Ver planes','plans()','primary wide')}`)
  return false
 }
 if(consume){d.sessions[key]=(d.sessions[key]||0)+1;u.days[day()]=d;save()}
 return true
}
function quotaList27(){
 return premium()?'':'<div class="card"><h3>Sesiones de hoy</h3>'+Object.entries(limits27).map(([k,n])=>'<div class="spread"><span>'+labels27[k]+'</span><b>'+(today().sessions?.[k]||0)+' / '+n+'</b></div>').join('')+'</div>'
}
function result27(title,hits,total){
 const passed=total>0&&hits*5>=total*4
 u.history.unshift({title,hits,total,date:day(),xp:0,passed})
 u.history=u.history.slice(0,150);save()
 return passed?'Aprobado':'No aprobado'
}
const clock27=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function sprint(){
 if(!quota27('timed'))return
 popup('Evaluación cronometrada',`<label>Tema<select id="subject27">${modules.map(([name],m)=>'<option value="'+m+'">'+name+'</option>').join('')}</select></label>
 <label>Preguntas<select id="length27"><option>5</option><option selected>10</option><option>20</option></select></label>
 <label>Duración <b id="time27"></b><input id="seconds27" type="range" step="30"></label>
 <div id="bounds27" class="spread"></div><p id="pass27"></p>${btn('Comenzar','timed27()','primary wide')}`)
 const size=$('#length27'),range=$('#seconds27')
 range.oninput=()=>$('#time27').textContent=clock27(+range.value)
 size.onchange=()=>{
  const n=Number(size.value)
  range.min=n*30;range.max=n*84;range.value=n*60;range.oninput()
  $('#bounds27').textContent=clock27(+range.min)+' – '+clock27(+range.max)
  $('#pass27').textContent='Aprobación · '+n*.8+' de '+n+' aciertos'
 }
 size.onchange()
}
function timed27(){
 const n=Number($('#length27').value),m=Number($('#subject27').value),seconds=Number($('#seconds27').value)
 if(![5,10,20].includes(n)||!testsByModule26[m]||!(seconds>=n*30&&seconds<=n*84))return
 const questions=pick(testsByModule26[m],n)
 if(questions.length<n)for(const q of shuffle(testsByModule26[m])){
  if(!questions.includes(q))questions.push(q)
  if(questions.length===n)break
 }
 if(questions.length===n)return start('Evaluación · '+modules[m][0],questions.map(q=>qTask(q)),{exam:true,seconds,bucket:'timed'})
}
function flashDeck27(){
 const rendered=new Set(parts.map(p=>p.c))
 const pool=concepts.flatMap((c,id)=>c.s==='mus'&&rendered.has(id)&&['Acción','Origen','Inserción'].every(k=>c.f.some(([label])=>label===k))?[id]:[])
 const region=id=>concepts[id].g.split(' (')[0]
 const peers=id=>pool.filter(j=>j!==id&&region(j)===region(id)&&flashText27(id)!==flashText27(j))
 return freshGroup('flash27',pool.filter(i=>peers(i).length),6).map((id,i)=>({type:'flash',id,other:shuffle(peers(id))[0],reverse:!!(i%2)}))
}
function flashText27(id){
 return concepts[id].f.filter(([k])=>['Acción','Origen','Inserción'].includes(k)).map(pair=>pair.join(' · ')).join('. ')
}
function flash27(e,g,t){
 if(t.other==null)Object.assign(t,flashDeck27()[0])
 const pair=shuffle([t.id,t.other]),labels=['Modelo A','Modelo B']
 g.key=t.reverse?flashText27(t.id):labels[pair.indexOf(t.id)]
 g.options=t.reverse?pair.map(flashText27):labels
 g.ref='Miología · '+concepts[t.id].g
 g.why=nameOf(t.id)+' · '+flashText27(t.id)
 g.mark=t.id
 e.innerHTML='<h2>'+(t.reverse?'¿Qué descripción corresponde al modelo?':'¿Qué modelo corresponde a esta descripción?')+'</h2>'+
 (t.reverse?'':'<p>'+esc(flashText27(t.id))+'</p><div class="frag">'+labels.map((name,i)=>btn('Ver '+name,'inspectFlash27('+i+')','soft')).join('')+'</div>')+
 '<div class="model stage" id="stage"></div>'+lessonTools26()+buttons(g.options)
 window.inspectFlash27=i=>{
  if(game!==g||g.task!==t||g.done)return
  const id=t.reverse?t.id:pair[i]
  e.querySelectorAll('.frag button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  g.view={layers:['mus'],ids:[t.id]}
  drawBody($('#stage'),{layers:['mus'],ids:[id]})
 }
 inspectFlash27(0)
}
