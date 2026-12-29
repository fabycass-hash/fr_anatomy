// Appending preserves the numeric indices used by the local review queue.
const caseLevels25=['Localización y morfología','Relaciones regionales','Vías y mecanismos','Correlación radiológica y quirúrgica','Integración multisistémica']
function append25(m,title,level,[stem,options,why,ref]){
 const source=ref?'MedPix 2.0 · '+ref[0]+' · '+ref[1]+' · Registro '+(ref[2]+1)+' · Siragusa et al. (2025)':'FR-HumanBody3D · Integración morfofuncional'
 const q=[ref?'Caso radiológico':'Integración',modules[m][0],stem,options,why,null,level,null,title,source]
 q.moduleId=m
 if(ref)q.medpix=ref
 moduleBank[m].push(q)
 return bank.push(q)-1
}
const clinicalDecks25=clinical25.map(([title,rows],k)=>rows.map(r=>append25(7,title,1+Math.floor(k/5),r)))
const reasoning25=transfer25.map((row,i)=>{
 const m=Math.floor(i/5),title=modules[m][3].split('|')[i%5]
 const pair=academic25[m][1].slice(i%5*2,i%5*2+2)
 return [...pair,row].map((r,j)=>append25(m,title,j?5:3,r))
})
// Fixed allocations avoid random reuse of the same identification in another unit.
const visual25=[
 [129,286],[188,46],[66,531],[387,515],[545,551],
 [170,324],[44,148],[147,529],[406,194],[346,130],
 [555,326],[25,67],[267,269],[467,521],[401,516],
 [1913,1914],[1920,1923],[136,229],[1933,1934],[1940,1943],
 [189,159],[196,501],[168,62],[58,180],[61,325],
 [486,41],[48,42],[0,1],[59,73],[219,49],
 [518,514],[6,17],[110,470],[265,341],[249,543]
]
const jointFields25={15:[1913,1914,1915,1916,1917,1918,1919],16:[1920,1921,1922,1923],18:[1933,1934,1935,1936,1937,1938,1939],19:[1940,1941,1942,1943,1944,1945]}
function source25(q){
 if(!q?.medpix)return ''
 return '<details><summary>Consultar el caso documentado</summary><p>El hallazgo se resume con fines docentes. Las preguntas y las situaciones condicionales son elaboración propia.</p><p>'+esc(q[9])+'</p><a target="_blank" rel="noopener noreferrer" href="'+caseSource25+'">Datos de MedPix 2.0 · buscar '+esc(q.medpix[0])+'</a> · <a target="_blank" rel="noopener noreferrer" href="https://doi.org/10.1007/s41019-025-00297-8">Publicación</a></details>'
}
const foundationIds25=foundation25.map((r,i)=>append25(i<5?0:8,(i<5?introTitles:histTitles)[i%5],1+i%5,r))
