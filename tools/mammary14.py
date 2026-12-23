"""Surface landmarks sampled from VH skin and schematic gland model in metres."""
import bpy,math,random
from mathutils import Vector
from pathlib import Path
models=Path('docs/models').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models/'fem.glb'))
skin=next(o for o in bpy.context.scene.objects if o.type=='MESH')
shift=Vector((.004,-.139,.77))
def patch(name,verts,faces):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 mesh.update()
 obj=bpy.data.objects.new(name,mesh)
 bpy.context.collection.objects.link(obj)
 for p in mesh.polygons:p.use_smooth=True
def combine(name,objects):
 bpy.ops.object.select_all(action='DESELECT')
 for o in objects:o.select_set(True)
 bpy.context.view_layer.objects.active=objects[0]
 bpy.ops.object.join()
 objects[0].name=name
def sphere(p,size):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=p)
 o=bpy.context.object
 o.scale=size
 return o
def link(a,b,r):
 d=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=r,depth=d.length,location=(a+b)/2)
 o=bpy.context.object
 o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 return o
random.seed(14)
def surface(x,y,h):
 hit,p,_,_=skin.ray_cast(Vector((x,-.3,y)),Vector((0,1,0)))
 assert hit
 return p+shift+Vector((0,-h,0))
for sign,sd in [(-1,'D'),(1,'I')]:
 x,y=(.094 if sign==1 else -.106),.393
 apex=surface(x,y,.001)
 for name,r0,r1 in [('Areola',.004,.019),('Papilla',.00001,.004)]:
  verts=[];faces=[]
  for i in range(8):
   r=r0+(r1-r0)*i/7
   for j in range(48):
    t=j*math.pi/24
    verts.append(surface(x+r*math.cos(t),y+r*math.sin(t),.00065+(.004*(1-(r/.004)**3) if name=='Papilla' else 0)))
    if i:
     a=(i-1)*48+j;b=(i-1)*48+(j+1)%48
     faces.append((a,a+48,b+48,b))
  patch(name+sd,verts,faces)
 lobules=[];ducts=[]
 for i in range(11):
  t=i*math.tau/11
  radial=Vector((math.cos(t),0,math.sin(t)))
  entry=apex+.002*radial-Vector((0,-.0006,0))
  junction=apex+.018*radial-Vector((0,-.013,0))
  ducts.append(link(entry,junction,.00085))
  for delta in [-.1,.1]:
   a=t+delta
   dist=random.uniform(.031,.042)
   dx,dy=dist*math.cos(a),dist*math.sin(a)
   terminal=surface(x+dx,y+dy,-.014)
   ducts.append(link(junction,terminal,.00053))
   for j in range(6):
    offset=Vector([random.uniform(-.0045,.0045) for _ in range(3)])
    lobules.append(sphere(terminal+offset,(.004,.004,.003)))
 combine('Lobules'+sd,lobules)
 combine('Ducts'+sd,ducts)
# Variable hair distribution indicated by a bounded patch sampled directly on the skin.
verts=[];faces=[]
for i in range(23):
 y=.015+.059*i/22
 for j in range(33):
  x=-.005+(j/16-1)*(.008+.034*i/22)
  verts.append(surface(x,y,.00075))
  a=len(verts)-1
  if i and j:faces.append((a-34,a-33,a,a-1))
patch('PubisF',verts,faces)
bpy.data.objects.remove(skin,do_unlink=True)
bpy.ops.export_scene.gltf(filepath=str(models/'Mammary.glb'),export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
