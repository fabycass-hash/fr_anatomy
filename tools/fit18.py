"""Run blender -b -P tools/fit18.py -- /tmp/frmesh after mesh_review.mjs.
Build replacements from original vertices. Inputs use the viewer's XYZ in mm.
"""
import bpy,bmesh,json,sys,numpy as np
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
root=Path(sys.argv[-1])
rows=json.loads((root/'index.json').read_text())
def read(file,key=None):
 i=next(i for i,r in enumerate(rows) if r['file']==file+'.glb' and (not key or r['key']==key))
 return np.fromfile(root/f'{i}.p','f').reshape(-1,3),np.fromfile(root/f'{i}.i','I').reshape(-1,3)
def tree(file,key=None):return BVHTree.FromPolygons(*read(file,key),all_triangles=True)
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
def add(name,p,faces):
 b=bpy.data.meshes.new(name)
 b.from_pydata((p[:,[0,2,1]]*[.001,-.001,.001]).tolist(),[],faces.tolist())
 b.update()
 o=bpy.data.objects.new(name,b)
 bpy.context.collection.objects.link(o)
 return o
def save(file):
 bpy.ops.export_scene.gltf(filepath=str(Path('docs/models',file+'.glb').resolve()),export_materials='NONE',export_animations=False,export_normals=False,export_texcoords=False)
def outside(tree,p):
 count=0
 for vec in [(1,.086,.07),(-.02,-.09,1),(-1,.02,-.08),(.06,.03,-1),(0,.99,-.02)]:
  origin=Vector(p);dr=Vector(vec);n=0
  for k in range(64):
   q,_,_,_=tree.ray_cast(origin,dr)
   if q is None:break
   origin=q+dr*.0003;n+=1
  count+=n%2==0
 return count>=3
male=tree('teg','FMA7163')
female=tree('fem')
def register(p,skins,name):
 # Identical local translations across a tube cross-section, decaying smoothly
 # over a 24 mm radius. Never splice disconnected terminals or delete branches.
 x=p.copy()
 for iteration in range(80):
  worst=.05
  for skin in skins:
   for a in x:
    q,n,_,d=skin.find_nearest(a)
    if d>worst and outside(skin,a):
     worst=d;target=a.copy();delta=(np.array(q)-a)*(1+1/d)
  if worst==.05:break
  w=np.maximum(0,1-np.sum((x-target)**2,axis=1)/24**2)**2
  x+=w[:,None]*delta
 print('FIT',name,iteration,round(float(np.linalg.norm(p-x,axis=1).max()),2),worst,flush=True)
 return x
reset()
for key in ['ZA122_0','ZA122_1']:
 p,f=read('Nerv',key)
 add(key,register(p,[male],key),f)
save('ThighM')
reset()
# The internal thoracic tributaries share the same local registration map.
v=[]
for file,keys in [('ExtraCardio',[f'XB{k}_{j}' for k in (53,54,55,56) for j in (0,1)]),('Vessels18',['Branch18_25D','Branch18_25I','Branch18_26D','Branch18_26I'])]:
 for key in keys:
  p,f=read(file,key)
  if key=='XB56_0':
   brachio=tree('VascularRoutes','FMA4751')
   last=p[p[:,1]>1340]
   a=min(last,key=lambda a:brachio.find_nearest(a)[3])
   q,n,_,d=brachio.find_nearest(a)
   p+=(np.array(q)-a)*(1+.35/d)*np.maximum(0,1-np.sum((p-a)**2,axis=1)/16**2)[:,None]**2
  v.append((key,p,f))
# Apply a common smooth posterior correction over the anterior thoracic wall.
p=np.vstack([r[1] for r in v])
depth=np.zeros(len(p))
for j,(x,y,z) in enumerate(p):
 if z<125 or y>1330:continue
 limits=[t.ray_cast((x,y,350),(0,0,-1))[0] for t in (male,female)]
 if all(a is not None for a in limits):
  depth[j]=max(0,z-min(a.z for a in limits)+6)
# Smooth upper envelope of required offsets. Translate cross sections together.
field=np.zeros(len(p))
for j in np.argsort(-depth):
 if depth[j]<=0:break
 if field[j]>=depth[j]:continue
 d2=np.sum((p-p[j])**2,axis=1)
 field=np.maximum(field,depth[j]*np.maximum(0,1-d2/45**2)**2)
p[:,2]-=field
print("MAX DISPLACEMENT",field.max())
i=0
for key,a,f in v:
 x=p[i:i+len(a)];i+=len(a)
 if key.startswith("XB56"):
  # Retract the supramanubrial bend while preserving the ostium.
  u=np.clip((x[:,2]-121)/9,0,1)
  x[:,2]-=6*u*u*(3-2*u)*np.exp(-((x[:,1]-1343)/16)**2)
 print('THORAX',key,[sum(outside(s,b) for b in x) for s in (male,female)])
 add(key,x,f)
save('Thorax18')
reset()
# Partition the source gland by its central bridge and superior midline process.
p,f=read('Visceral','ZA166_0')
for name,planes in [('ThyD',[(-6,-1,0)]),('ThyI',[(6,1,0)]),('ThyBridge',[(-6,1,0),(6,-1,0),(1406,-1,2)]),('ThyVariant',[(-6,1,0),(6,-1,0),(1406,1,2)])]:
 o=add(name,p,f)
 b=bmesh.new();b.from_mesh(o.data)
 for offset,sign,axis in planes:
  co=Vector();co[axis]=offset*.001
  no=Vector();no[axis]=sign
  cut=bmesh.ops.bisect_plane(b,geom=list(b.verts)+list(b.edges)+list(b.faces),plane_co=co,plane_no=no,clear_inner=True,dist=.000001)
  edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge) and e.is_boundary]
  if edges:bmesh.ops.holes_fill(b,edges=edges,sides=0)
 bmesh.ops.recalc_face_normals(b,faces=list(b.faces))
 assert len(b.faces)>10
 print(name,len(b.faces),sum(e.is_boundary for e in b.edges))
 b.to_mesh(o.data);b.free()
save('Thyroid18')

# Retarget the lower posterior division and axillary origin to the two ends
# of the posterior cord. Transport cross sections, retaining distal axilla.
reset()
for side,ax,cord in [('D','FR9','ZA102_0'),('I','FR10','ZA102_1')]:
 def rings(file,key):
  p,f=read(file,key)
  q=p.astype(float).reshape(-1,12,3)
  assert np.max(np.linalg.norm(q-q.mean(1)[:,None],axis=2))<2
  return q,f
 c,_=rings('Nerv',cord)
 proximal,distal=sorted(c.mean(1)[[0,-1]],key=lambda v:-v[1])
 for file,key in [('Plexus','Posterior2'+side),('pns',ax)]:
  q,f=rings(file,key)
  centers=q.mean(1)
  if centers[0,1]<centers[-1,1]:q=q[::-1];centers=centers[::-1]
  if key==ax:
   end=next(i for i,x in enumerate(centers) if x[1]<distal[1]-13)
   start=distal
  else:
   end=len(q)-1
   start=centers[0]
  target=centers[end] if key==ax else proximal
  for j in range(end+1):
   t=j/end
   origin=centers[j]
   a=centers[min(j+1,end)]-centers[max(0,j-1)]
   b=target-start
   if key==ax:
    b=b*(1-t)+(centers[end+1]-centers[end-1])*end*.5*t
   rot=Vector(a).rotation_difference(Vector(b)).to_matrix()
   q[j]=(q[j]-origin)@np.array(rot).T+start*(1-t)+target*t
  add(key,q.base.reshape(-1,3),f)
save('Plexus18')
