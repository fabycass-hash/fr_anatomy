let book=null
function closeReader(){
 const old=book
 book=null
 old?.job?.destroy().catch(()=>{})
 old?.image?.close()
}
function reader(){
 page('Mis láminas',`<p>Abre un atlas PDF de cualquier extensión o una fotografía de un fantoma o corte anatómico. Usa material sin datos personales. El archivo y las marcas permanecen en memoria solo hasta salir o cambiar de archivo.</p>
 <div class="filters"><label>Atlas PDF<input id="book" type="file" accept="application/pdf" onchange="openBook(this.files[0],true)"></label>
 <label>Fotografía<input type="file" accept="image/jpeg,image/png" onchange="openBook(this.files[0],false)"></label></div>
 <p id="bookStatus" role="status"></p><section hidden id="readerNav">
 <div class="spread"><button onclick="drawPage(book.page-1)">Anterior</button><label>Pág. <input id="pageNo" type="number" min="1" onchange="drawPage(Number(this.value))"> / <span id="pageCount"></span></label><button onclick="drawPage(book.page+1)">Siguiente</button></div>
 <div class="spread"><button onclick="zoomBook(1)">Ajustar</button><button onclick="zoomBook(2)">2×</button><button onclick="zoomBook(4)">4×</button></div>
 <div id="surface"></div><div id="marks"></div></section>`,'anatomy()')
}
async function openBook(file,pdf){
 if(!file)return
 closeReader()
 const b=book={page:1,marks:[],zoom:1,busy:false}
 $('#readerNav').hidden=true
 $('#surface').replaceChildren()
 $('#bookStatus').textContent='Abriendo archivo…'
 try{
  if(pdf){
   b.job=loadBook(file)
   b.doc=await b.job.promise
  }else{
   b.image=await createImageBitmap(file)
   if(book!==b)return b.image.close()
  }
  if(book!==b)return
  b.count=b.doc?.numPages||1
  $('#pageCount').textContent=$('#pageNo').max=b.count
  $('#readerNav').hidden=false
  await drawPage(1)
 }catch(e){if(book===b)$('#bookStatus').textContent='No se pudo abrir. Usa un PDF sin contraseña o una imagen JPG o PNG.'}
}
function zoomBook(scale){
 book.zoom=scale
 if($('#surface canvas'))$('#surface canvas').style.width=scale*100+'%'
}
async function drawPage(n,mark=null){
 const b=book
 if(!b||b.busy)return
 n=Math.min(b.count,Math.max(1,Math.round(n)||1))
 b.busy=true
 $('#bookStatus').textContent='Preparando lámina…'
 try{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  if(b.doc){
   const p=await b.doc.getPage(n),size=p.getViewport({scale:1})
   const viewport=p.getViewport({scale:2200/Math.max(size.width,size.height)})
   canvas.width=viewport.width;canvas.height=viewport.height
   await p.render({canvasContext:ctx,viewport}).promise
   p.cleanup()
  }else{
   const scale=Math.min(1,2200/Math.max(b.image.width,b.image.height))
   canvas.width=b.image.width*scale;canvas.height=b.image.height*scale
   ctx.drawImage(b.image,0,0,canvas.width,canvas.height)
  }
  if(book!==b)return
  b.page=n;$('#pageNo').value=n
  $('#surface').replaceChildren(canvas)
  zoomBook(mark?1:b.zoom)
  $('#surface').scrollTo(0,0)
  $('#bookStatus').textContent=mark?'Identifica la estructura marcada.':'Toca una estructura para crear una estación de autoevaluación. Elige imágenes sin rótulos visibles.'
  if(mark){
   ctx.beginPath();ctx.arc(mark.x,mark.y,28,0,Math.PI*2)
   ctx.lineWidth=14;ctx.strokeStyle='#062b35';ctx.stroke()
   ctx.lineWidth=8;ctx.strokeStyle='#33fdeb';ctx.stroke()
   $('#marks').innerHTML='<details><summary>Ver respuesta</summary><p>'+esc(mark.name)+'</p></details>'+btn('Siguiente estación','reviewMark()')+btn('Editar','drawPage(book.page)')
  }else{
   markList()
   canvas.onclick=e=>{
    if(b.busy||book!==b)return
    const rect=canvas.getBoundingClientRect()
    const name=prompt('Nombre de la estructura')?.trim()
    if(!name)return
    b.marks.push({page:n,name,x:(e.clientX-rect.left)*canvas.width/rect.width,y:(e.clientY-rect.top)*canvas.height/rect.height})
    markList()
   }
  }
 }catch(e){if(book===b)$('#bookStatus').textContent='No se pudo mostrar la lámina. Prueba con otra página o archivo.'}
 finally{b.busy=false}
}
function markList(){
 $('#marks').innerHTML=book.marks.length?btn('Repasar marcas ('+book.marks.length+')','book.queue=[];reviewMark()','primary wide')+btn('Deshacer última marca','book.marks.pop();markList()'):''
}
function reviewMark(){
 if(book.busy)return
 if(!book.queue.length){
  if(!book.marks.length||!quota27('test',true))return
  book.queue=shuffle(book.marks)
 }
 const mark=book.queue.pop()
 drawPage(mark.page,mark)
}
