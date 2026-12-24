"""After node tools/mesh_review.mjs. blender -b -P tools/surface_review.py -- /tmp/frmesh"""
import json,sys,numpy as np
from mathutils.bvhtree import BVHTree
from pathlib import Path
root=Path(sys.argv[-1])
rows=json.loads((root/'index.json').read_text())
def xyz(i):return np.fromfile(root/f'{i}.p','f').reshape(-1,3)
def faces(i):return np.fromfile(root/f'{i}.i','I').reshape(-1,3)
for sex,key in [('M','FMA7163'),('F','VH_F_skin')]:
 i=next(j for j,r in enumerate(rows) if r['key']==key or (sex=='F' and r['file']=='fem.glb'))
 skin=BVHTree.FromPolygons(xyz(i),faces(i),all_triangles=True)
 with (root/f'{sex}.tsv').open('w') as out:
  for i,r in enumerate(rows):
   if r['s'] not in ['ner','car','lin','uri','rep','end','mus','esq','art','dig','res','vision','hearing']:continue
   if r['file'] in ['OrganRefs.glb','Osteology.glb']:continue
   if sex=='M' and r['file'] in ['gyn.glb','FemaleUrinary.glb','ChestF.glb']:continue
   if sex=='F' and (r['file'] in ['uri.glb','rep.glb'] or r['key']=='ZA165_0'):continue
   points=xyz(i)
   dst=np.zeros((len(points),4),'f')
   for j,p in enumerate(points):
    q,n,_,d=skin.find_nearest(p)
    dst[j,0]=d if (p-q).dot(n)>0 else -d
    dst[j,1:]=n
   d=dst[:,0]
   if d.max()>0:dst.tofile(root/f'{sex}{i}.d')
   print(i,r['file'],r['key'],r['s'],r['n'],r['side'],len(d),sum(d>1),round(float(d.max()),2),sep='\t',file=out,flush=True)
