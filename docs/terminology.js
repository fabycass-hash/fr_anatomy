// Preserve the imported source and the exact lookup keys of image markers.
function anatomicalText(s){
 s=s.replaceAll('con el pulgar hacia arriba','con el antebrazo en posición neutra entre pronación y supinación')
 .replaceAll('hacia abajo y adentro','inferomedialmente').replaceAll('hacia abajo y adelante','en sentido anteroinferior')
 .replaceAll('hacia arriba y atrás','en sentido posterosuperior').replaceAll('rotación hacia arriba','rotación superior')
 .replaceAll('la rota hacia arriba','la rota superiormente')
 s=s.replaceAll('hacia delante y arriba','en sentido anterosuperior')
 return s.replaceAll('masa hipofisaria que crece hacia arriba','masa hipofisaria con extensión supraselar')
 .replaceAll('unos segmentos más abajo','varios segmentos caudales a la lesión')
 .replaceAll('dos niveles por arriba','dos niveles más craneales')
 .replaceAll('por abajo y medialmente','inferomedialmente')
 .replaceAll('por arriba','superiormente').replaceAll('por abajo','inferiormente')
 .replaceAll('hacia arriba','en sentido superior').replaceAll('hacia abajo','en sentido inferior')
}
for(const q of bank){
 q[2]=anatomicalText(q[2])
 if(!q[5]?.pins)q[3]=q[3].map(anatomicalText)
 if(typeof q[4]==='string')q[4]=anatomicalText(q[4])
}
for(const c of concepts){
 if(c.d)c.d=anatomicalText(c.d)
 for(const pair of c.f||[])if(typeof pair[1]==='string')pair[1]=anatomicalText(pair[1])
}
