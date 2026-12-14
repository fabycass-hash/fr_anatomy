const organFiles=[...new Set(specimens.flatMap(([,rows])=>rows.map(r=>r[0])))]
const organGroups=specimens.map(([title,rows],index)=>{
 const ids=rows.map(([key,name,label],j)=>{
  const a=ANAT_DATA,i=a.concepts.length
  const eyeColors=['#dfaa9b','#dfaa9b','#edc4b6','#ffad6a','#aacddd','#1a293c','#a3dbe7','#985851','#ce5959','#97c8a9','#bce2eb','#507e94','#714141','#367b80','#a7c3dc','#cedbe3','#eeeade','#af675b','#e3a361','#e6d57e','#dbbf4d','#d19a61','#eee8df']
  const col=index===0?(eyeColors[j]||(j<30?'#bb5048':'#edcc83')):['#da7e70','#b54a52','#d89965','#bc828a','#ebc799','#87b4bd','#9c596b'][j%7]
  a.concepts.push({n:label,g:title,s:key,f:[],d:'Human Reference Atlas · '+title,organ:index})
  a.parts.push({id:key+':'+name,c:i,en:name,sd:'',col})
  return i
 })
 return {title,ids,layers:[...new Set(rows.map(r=>r[0]))]}
})
Object.assign(ANAT_DATA.systems.find(s=>s.k==='rep'),{n:'Sistema reproductor',d:'Órganos reproductores del modelo seleccionado.'})
