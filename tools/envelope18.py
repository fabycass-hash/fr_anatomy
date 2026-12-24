"""Blender -b -P tools/envelope18.py -- /tmp/frmesh. Check directional silhouettes, not tissue occupancy."""
exec(open('tools/fit18.py').read().split('def register(')[0])
with open('envelope18.tsv','w') as out:
 print('Modelo','Archivo','ID','Dirección','Vértices','Sin_intersección','Exterior','Profundidad_mínima_mm',sep='\t',file=out)
 for sex,skin in [('M',male),('F',female)]:
  for r in rows:
   key=r['key']
   if r['file']=='Thorax18.glb':directions=[(0,0,1)]
   elif r['file']==('ThighM.glb' if sex=='M' else 'Nerv.glb') and key.startswith('ZA122_'):
    side=-1 if r['side']=='D' else 1
    directions=[(0,0,1),(side,0,0),(side,0,1)]
   else:continue
   pts,_=read(r['file'][:-4],key)
   for direction in directions:
    n=Vector(direction).normalized()
    depth=[]
    for pt in pts:
     q=skin.ray_cast(Vector(pt)+n*1000,-n)[0]
     if q is not None:depth.append((q-Vector(pt)).dot(n))
    print(sex,r['file'],key,direction,len(pts),len(pts)-len(depth),sum(x<-.05 for x in depth),round(min(depth),3),sep='\t',file=out)
