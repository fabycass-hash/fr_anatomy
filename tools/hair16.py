"""blender -b -P tools/hair16.py. Cosmetic scalp covering fitted to VH_F."""
import bpy,bmesh,sys,math
from mathutils import Vector,Matrix
from pathlib import Path
models=Path('docs/models').resolve()
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
def save(k):
 bpy.ops.export_scene.gltf(filepath=str(models/(k+'.glb')),export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False,use_selection=True,export_apply=True)
def select(o):
 bpy.ops.object.select_all(action='DESELECT')
 o.select_set(True);bpy.context.view_layer.objects.active=o
reset()
bpy.ops.import_scene.gltf(filepath=str(models/'fem.glb'))
skin=next(o for o in bpy.context.scene.objects if o.type=='MESH')
verts=[(-.005+.004,.058-.139,.887+.770)]
faces=[]
# A single closed crown, with an open posterior skirt sharing its rim.
N=128
for i in range(1,33):
 for j in range(N):
  a=j*2*math.pi/N
  front=max(0,-math.cos(a))
  h=.758+.047*front**.52+.002*math.cos(7*a)*front
  polar=math.acos((h-.766)/.116)*i/32
  direction=Vector((.084*math.sin(a)*math.sin(polar),.105*math.cos(a)*math.sin(polar),.116*math.cos(polar))).normalized()
  hit,p,_,_=skin.ray_cast(Vector((-.005,.058,.766)),direction)
  assert hit
  p+=direction*(.002+.004*(1-i/32)+.0008*math.sin(46*a+polar*3)*math.sin(polar))
  verts.append((p.x+.004,p.y-.139,p.z+.77))
  k=1+(i-1)*N+j;l=1+(i-1)*N+(j+1)%N
  faces.append((0,l,k) if i==1 else (k-N,l-N,l,k))
prev=[1+31*N+j%N for j in range(-32,33)]
rim=[Vector(verts[k]) for k in prev]
for i in range(1,55):
 t=i/54;row=[]
 for j,p in enumerate(rim):
  u=j/32-1
  x=p.x+.016*u*t+.004*t*math.sin(21*t+3*u)
  z=p.z-.337*t+t**6*(.035*u*u+.009*math.cos(29*u))
  y=p.y+.014*t*math.sin(15*t)+.003*t*math.cos(60*u+12*t)
  hit,q,_,_=skin.ray_cast(Vector((x-.004,.4,z-.77)),Vector((0,-1,0)))
  if hit:y=max(y,q.y-.139+.007+.002*math.cos(60*u+12*t))
  row.append(len(verts));verts.append((x,y,z))
  if j:faces.append((prev[j-1],prev[j],row[j],row[j-1]))
 prev=row
mesh=bpy.data.meshes.new('hair');mesh.from_pydata(verts,[],faces);mesh.update()
hair=bpy.data.objects.new('FMA70751',mesh);bpy.context.collection.objects.link(hair)
select(hair)
hair.modifiers.new('volume','SOLIDIFY').thickness=.0015
save('LongHair')
