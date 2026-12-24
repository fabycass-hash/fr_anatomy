import * as T from 'three'

// Stable in mesh coordinates, including after disassembly. This is surface relief,
// not measured fibre orientation or additional anatomical geometry.
export function surface(mesh,system){
 const muscle=system==='mus'||system==='Myology',bone=system==='esq'
 const fibrous=muscle||system==='art'
 const wet=['car','uri','rep','dig','res'].includes(system)
 mesh.material.roughness=bone?.74:wet?.4:muscle?.49:.58
 if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
 const box=mesh.geometry.boundingBox,span=box.getSize(new T.Vector3())
 const major=span.x>span.y&&span.x>span.z?'yzx':span.z>span.y?'xyz':'xzy'
 mesh.material.customProgramCacheKey=()=>system+major
 mesh.material.onBeforeCompile=shader=>{
  shader.uniforms.grainScale={value:1/Math.max(span.x,span.y,span.z,.00001)}
  shader.vertexShader='varying vec3 tissuePos; uniform float grainScale;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   `#include <begin_vertex>
    tissuePos=position.${major}*grainScale;`)
  shader.fragmentShader=`
   varying vec3 tissuePos;
   float speck(vec3 p){
    p=fract(p*vec3(.1031,.11369,.13787));
    p+=dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
   }
   float grain(vec3 p){
    vec3 q=floor(p),f=smoothstep(vec3(0.),vec3(1.),fract(p));
    vec2 m=vec2(0.,1.);
    return mix(mix(mix(speck(q),speck(q+m.yxx),f.x),mix(speck(q+m.xyx),speck(q+m.yyx),f.x),f.y),
     mix(mix(speck(q+m.xxy),speck(q+m.yxy),f.x),mix(speck(q+m.xyy),speck(q+m.yyy),f.x),f.y),f.z)-.5;
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 coord=tissuePos*vec3(${fibrous?'280.,280.,10.':'160.,160.,160.'});
   float relief=grain(coord)*clamp(1.-length(fwidth(coord))*.42,0.,1.);
   // Low-frequency variation and fine, antialiased surface detail in object space.
   float mottling=grain(tissuePos*8.);
   float detailFade=1.-smoothstep(.001,.006,length(fwidth(tissuePos)));
   float fine=grain(tissuePos*vec3(${fibrous?'520.,520.,18.':'340.,340.,340.'}))*detailFade;
   diffuseColor.rgb*=vec3(1.)+mottling*vec3(${bone?'.09,.11,.15':'.08,.16,.19'})+fine*.23;
   diffuseColor.rgb*=1.+relief*${muscle?'.62':bone?'.38':'.22'}+grain(tissuePos*22.)*.17;
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+relief*.19+fine*.16,.24,.94);
  `)
 }
}
