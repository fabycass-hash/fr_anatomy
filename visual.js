function renderPlate(img){
 const [w,h,url]=atlasMedia[img.file],[x,y]=img.at,[l,t,bw,bh]=img.box
 const r=Math.max(2.3,Math.min(5,Math.min(bw,bh)*.03))
 const [left,top,width,height]=[l,t,bw,bh]
 return `<figure class="plate" tabindex="0" role="button" aria-label="Ampliar imagen" onclick="inspectPlate(this)" onkeydown="if(event.key==='Enter')inspectPlate(this)"><div class="plateframe"><svg viewBox="${left} ${top} ${width} ${height}" role="img" aria-label="${esc(img.view)}. Identifica la estructura en el centro del anillo."><image x="${img.file.startsWith("vh")?0:(400-w)/2}" width="${w}" height="${h}" preserveAspectRatio="none" href="${url}"/><g transform="translate(${x} ${y}) scale(${r/6})"><circle r="6" fill="none" stroke="#042638" stroke-width="3.8"/><circle r="6" fill="none" stroke="#16efd3" stroke-width="2.1"/><circle r=".8" fill="#073643"/><circle r=".43" fill="#4effda"/></g></svg></div>
 <figcaption>${esc(img.kind)} · ${esc(img.view)} · Ampliar</figcaption></figure>`
}
function visual(q){
 if(q[5]?.plate)return textbook(q)
 if(q[5]?.lab)return labFigure(q)
 if(q[5]?.file)return renderPlate(q[5])
 if(q[5]?.values && !Array.isArray(q[5]))return chartView(q[5])
 if(!q[5])return ''
 if(!Array.isArray(q[5]))return '<img class="flag" alt="Bandera por identificar" src="'+flags[q[5]]+'">'
 let [index,x,y]=q[5],[w,h,url]=volume[index]
 return `<figure class="scan"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="RM T1, plano ${q[1]}, estructura centrada en el marcador"><image width="${w}" height="${h}" href="${url}"/><g transform="translate(${x} ${y})"><circle r="8" fill="none" stroke="#001a20" stroke-width="4"/><circle r="8" fill="none" stroke="#4df5d2" stroke-width="2"/><path d="M-19 0h7M12 0h7M0 12v7M0 -19v7" stroke="#4df5d2" stroke-width="2"/></g></svg><figcaption>RM T1 · ${q[1]} · ${index<3?'Anterior a la derecha':'Convención neurológica'} · Ampliar</figcaption></figure>`
}
function labFigure(q,options=null){
 const {lab,size:[w,h],pins,view}=q[5]
 const scale=Math.min(320/w,398/h)
 const H=Math.max(150,h*scale+56),dx=(376-w*scale)/2,dy=(H-h*scale)/2
 const coords=name=>[dx+pins[name][0]*scale,dy+pins[name][1]*scale]
 const [x,y]=coords(q[3][0])
 const ring=`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#083646" stroke-width="5"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#43ffe6" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2" fill="#062b35" stroke="white"/>`
 let marks='',buttons=''
 if(options){
  const anchors=options.map(coords),placed=[]
  anchors.forEach(([a,b],i)=>{
   let best=Infinity,left,top
   for(const radius of [36,50,68,85,112])for(let j=0;j<24;j++){
    const t=j*Math.PI/12,u=a+radius*Math.cos(t),v=b+radius*Math.sin(t)
    if(u<20||u>356||v<20||v>H-20)continue
    const gap=(arr,min)=>arr.reduce((s,[r,c])=>s+Math.max(0,min-Math.hypot(r-u,c-v)),0)
    const score=radius+gap(placed,47)*100+gap(anchors,29)*20
    if(score<best){best=score;left=u;top=v}
   }
   placed.push([left,top])
   marks+=`<path d="M${a} ${b} L${left} ${top}" stroke="white" stroke-width="4"/><path d="M${a} ${b} L${left} ${top}" stroke="#0b3443" stroke-width="2"/><circle cx="${a}" cy="${b}" r="4" fill="#002838" stroke="#52ffde" stroke-width="2"/>`
   buttons+=`<button class="pin" style="left:${left/3.76}%;top:${top*100/H}%" aria-label="Punto ${'ABCD'[i]}" onclick="answer(${i})">${'ABCD'[i]}</button>`
  })
 }
 return `<figure class="labFrame"><div class="labScroll"><div class="pinBoard"><svg viewBox="0 0 376 ${H}" role="img" aria-label="${esc(view)}"><image href="${labMedia[lab]}" x="${dx}" y="${dy}" width="${w*scale}" height="${h*scale}" preserveAspectRatio="none"/>${options?marks:ring}</svg>${buttons}</div></div><figcaption>${esc(view)} <button type="button" aria-pressed="false" onclick="zoomLab(this)">Ampliar</button> · Ampliar</figcaption></figure>`
}
function zoomLab(button){
 const pane=button.closest('figure').querySelector('.labScroll')
 const zoom=pane.classList.toggle('zoomed')
 button.textContent=zoom?'Ajustar':'Ampliar'
 button.setAttribute('aria-pressed',String(zoom))
 const focus=pane.querySelector('circle')
 pane.scrollLeft=zoom?(pane.scrollWidth*(pane.querySelector('.pin') ? 0.5 : parseFloat(focus.getAttribute('cx'))/376)-pane.clientWidth/2):0
}

function inspectPlate(figure){
 const copy=figure.querySelector('svg').cloneNode(true)

 popup('Detalle de la lámina','<label>Ampliación<input id="plateZoom" type="range" min="100" max="400" step="25" value="100"></label><div class="scaleDiagram" id="plateViewport"></div>')
 const area=$('#plateViewport')
 area.append(copy)
 copy.style.cssText='display:block;width:100%;min-width:0;height:auto;max-height:none'
 $('#plateZoom').oninput=e=>{
  const x=(area.scrollLeft+area.clientWidth/2)/area.scrollWidth
  const y=(area.scrollTop+area.clientHeight/2)/area.scrollHeight
  copy.style.width=e.target.value+'%'
  area.scrollLeft=x*area.scrollWidth-area.clientWidth/2
  area.scrollTop=y*area.scrollHeight-area.clientHeight/2
 }
}
