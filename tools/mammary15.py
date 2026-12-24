"""Surface landmarks sampled from VH skin and schematic gland model in metres."""
import bpy,math,random
from mathutils import Vector
from pathlib import Path
models=Path('docs/models').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models/'fem.glb'))
skin=next(o for o in bpy.context.scene.objects if o.type=='MESH')
# Sample anterior surface only, in assembled Blender coordinates.
bpy.ops.import_scene.gltf(filepath=str(models/'ChestF.glb'))
muscles=[o for o in bpy.context.scene.objects if o.type=='MESH' and o!=skin]
for o in muscles:o.hide_select=True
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
 assert hit,(x,y)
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
 # Each layer shares a boundary with the next. The retromammary plane
 # contains loose connective tissue rather than an empty interval.
 # Restrict the region to the anterior chest. At the lateral fold a ray
 # may otherwise hit the side or back of the torso.
 from functools import lru_cache
 @lru_cache(None)
 def limit(theta):
  last=surface(x,y,-.0015)
  for j in range(1,51):
   dx=.055*j/50*math.cos(theta);dy=.058*j/50*math.sin(theta)
   q=surface(x+dx,y+dy,-.0015)
   if q.y>-.166 or (q-last).length>.0045:return max(.02,(j-1)/50)
   last=q
  return 1
 def fit(dx,dy):
  phi=round(math.atan2(dy/.058,dx/.055),6)
  return limit(phi)
 def envelope(dx,dy):
  f=fit(dx,dy)
  outer=surface(x+dx*f,y+dy*f,-.0015)
  r=min(1,math.hypot(dx/.055,dy/.058))
  inner=outer.copy()
  inner.y+=.005+.037*(1-r*r)**1.5
  # Blend to the schematic envelope near a free edge. Avoid chasing
  # the posterior wall through gaps between pectoral portions.
  hits=[]
  for o in muscles:
   ok,pt,_,_=o.ray_cast(Vector((outer.x,-.5,outer.z)),Vector((0,1,0)))
   if ok:hits.append(pt.y)
  if hits:
   gap=min(hits)-inner.y
   weight=max(0,min(1,(.012-abs(gap))/.009))
   inner.y+=gap*weight**2*(3-2*weight)
  return outer,inner
 def between(dx,dy,f):
  outer,inner=envelope(dx,dy)
  return outer.lerp(inner,f)
 for name,f0,f1 in [('Fat',0,.76),('Loose',.76,.96),('PectoralFascia',.96,1),('Superficial',-.024,0)]:
  verts=[];faces=[];n=64
  for f in [f0,f1]:
   for i in range(21):
    r=max(.001,i/20)
    for j in range(n):
     t=j*math.tau/n
     verts.append(between(.055*r*math.cos(t),.058*r*math.sin(t),f))
     if i:
      a=len(verts)-1;b=a+1 if j<n-1 else a-n+1
      face=(a-n,a,b,b-n)
      faces.append(face if f==f0 else face[::-1])
  mid=len(verts)//2
  for j in range(n):
   a=mid-n+j;b=mid-n+(j+1)%n
   faces.append((a,a+mid,b+mid,b))
  faces.extend([tuple(range(n)),tuple(reversed(range(mid,mid+n)))])
  patch(name+sd,verts,faces)
 lobules=[];ducts=[]
 for i in range(13):
  t=i*math.tau/13
  direction=Vector((math.cos(t),0,math.sin(t)))
  entry=apex+.0016*direction+Vector((0,.0006,0))
  junction=between(.017*math.cos(t),.017*math.sin(t),.32)
  ducts.append(link(entry,junction,.00078))
  for delta in [-.134,0,.134]:
   a=t+delta
   dist=random.uniform(.021,.039)
   dx,dy=dist*math.cos(a),dist*math.sin(a)
   terminal=between(dx,dy,random.uniform(.3,.52))
   ducts.append(link(junction,terminal,.00047))
   for j in range(8):
    offset=Vector([random.uniform(-.004,.004),random.uniform(-.002,.002),random.uniform(-.004,.004)])
    lobules.append(sphere(terminal+offset,(.004,.0026,.004)))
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
for o in muscles:bpy.data.objects.remove(o,do_unlink=True)
bpy.data.objects.remove(skin,do_unlink=True)
bpy.ops.export_scene.gltf(filepath=str(models/'Mammary.glb'),export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
