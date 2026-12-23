"""blender -b -P tools/female15.py -- HRA_folder. Use the original v14 fem.glb as input."""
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
def weld(o):
 b=bmesh.new();b.from_mesh(o.data)
 bmesh.ops.remove_doubles(b,verts=list(b.verts),dist=.000001)
 bmesh.ops.recalc_face_normals(b,faces=list(b.faces))
 print(o.name,len(b.verts),'vertices',sum(e.is_boundary for e in b.edges),'boundary edges')
 b.to_mesh(o.data);b.free();o.data.update()
reset()
src=Path(sys.argv[-1])
for file in ['Urinary_Bladder','Ureter_L','Ureter_R','Kidney_L','Kidney_R']:
 bpy.ops.import_scene.gltf(filepath=str(src/(file+'.glb')))
parts={}
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 n=o.name
 key='FMA15900' if 'bladder' in n or 'orifice' in n or 'trigone' in n else ('FMA7204' if n.endswith('_R') else 'FMA7205') if 'kidney_capsule' in n else ('FMA15571' if 'right' in n or n.endswith('_R') else 'FMA15572') if n.endswith('_ureter') or 'renal_pelvis' in n else None
 if not key:continue
 mat=o.matrix_world.copy();o.parent=None
 o.matrix_world=Matrix.Translation((.01,-.16,.79))@mat
 parts.setdefault(key,[]).append(o)
for key,objs in parts.items():
 select(objs[0])
 for obj in objs:obj.select_set(True)
 if len(objs)>1:bpy.ops.object.join()
 objs[0].name=key
 weld(objs[0])
# Teaching approximation from the HRA bladder neck, anterior to the vaginal wall.
curve=bpy.data.curves.new('urethra','CURVE')
curve.dimensions='3D';curve.bevel_depth=.003;curve.bevel_resolution=5;curve.use_fill_caps=True
s=curve.splines.new('BEZIER');s.bezier_points.add(3)
for p,co in zip(s.bezier_points,[(-.0025,-.108,.774),(-.0025,-.111,.763),(-.002,-.110,.749),(-.002,-.107,.736)]):
 p.co=co;p.handle_left_type=p.handle_right_type='AUTO'
urethra=bpy.data.objects.new('FMA19667',curve);bpy.context.collection.objects.link(urethra)
select(urethra);bpy.ops.object.convert(target='MESH')
for objs in parts.values():objs[0].select_set(True)
assert len(bpy.context.selected_objects)==6
save('FemaleUrinary')
reset()
bpy.ops.import_scene.gltf(filepath=str(models/'fem.glb'))
skin=next(o for o in bpy.context.scene.objects if o.type=='MESH')
select(skin);weld(skin)
save('fem')
mod=skin.modifiers.new('overview','DECIMATE');mod.ratio=.48
save('SkinPreview')
# Curved posterior hair mantle with gently staggered tips. Coordinates local to VH skin.
verts=[];faces=[]
for i in range(91):
 t=i/90
 for j in range(101):
  u=j/50-1
  theta=u*1.64
  a=min(1,t/.28)*math.pi/2
  radius=.093*math.sin(a)+.0002+.015*max(0,t-.3)
  x=-.005+radius*math.sin(theta)+.004*t*math.sin(21*t+3*u)
  z=.881-.102*(1-math.cos(a))-.36*max(0,t-.28)/.72+t**6*(.035*u*u+.009*math.cos(29*u))
  y=.052+.108*math.sin(a)*math.cos(theta)+.003*math.cos(60*u+12*t)+.01*t*math.sin(17*t)
  if t>.25:
   hit,p,_,_=skin.ray_cast(Vector((x,.4,z)),Vector((0,-1,0)))
   if hit:y=max(y,p.y+.01+.002*math.cos(60*u+12*t))
  verts.append((x+.004,y-.139,z+.77))
  k=len(verts)-1
  if i and j:faces.append((k-102,k-101,k,k-1))
mesh=bpy.data.meshes.new('hair');mesh.from_pydata(verts,[],faces);mesh.update()
hair=bpy.data.objects.new('FMA70751',mesh);bpy.context.collection.objects.link(hair)
select(hair)
hair.modifiers.new('volume','SOLIDIFY').thickness=.004
save('LongHair')
