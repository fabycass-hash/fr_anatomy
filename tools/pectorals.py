"""Fit shared pectoral reference to the female chest with a bounded local displacement.
blender -b -P tools/pectorals.py -- /tmp/pect.json"""
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
models=Path('docs/models').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models/'fem.glb'))
skin=next(o for o in bpy.context.scene.objects if o.type=='MESH')
for key,data in json.loads(Path(sys.argv[-1]).read_text()).items():
 verts=[]
 for x,y,z in zip(*[iter(data['v'])]*3):
  cx=-.102 if x<0 else .098
  r=math.hypot((x-cx)/.055,(y-1.163)/.058)
  if r<1.8:
   hit,p,_,_=skin.ray_cast(Vector((x-.004,-.3,y-.77)),Vector((0,1,0)))
   if hit:
    skinDepth=-p.y+.139
    depth=skinDepth-.0065-.037*max(0,1-r*r)**1.5
    # Preserve posterior insertions. Blend back to the source outside the breast.
    t=max(0,min(1,(1.8-r)/.8))
    delta=min(.032,max(0,z-depth))
    z-=t*t*(3-2*t)*delta*.94
  verts.append((x,-z,y))
 faces=list(zip(*[iter(data['f'])]*3))
 mesh=bpy.data.meshes.new(key);mesh.from_pydata(verts,[],faces);mesh.update()
 obj=bpy.data.objects.new(key,mesh);bpy.context.collection.objects.link(obj)
bpy.data.objects.remove(skin,do_unlink=True)
bpy.ops.export_scene.gltf(filepath=str(models/'ChestF.glb'),export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
