"""blender -b -P tools/renal_check.py. Check bounds in the viewer's coordinate frame."""
import bpy
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
for model in ('fem','FemaleUrinary'):
 bpy.ops.import_scene.gltf(filepath=str(Path('docs/models',model+'.glb').resolve()))
skin=bpy.data.objects['VH_F_skin']
for name in ('FMA7204','FMA7205','FMA19667'):
 obj=bpy.data.objects[name]
 points=[obj.matrix_world@v.co-Vector((.004,-.139,.770)) for v in obj.data.vertices]
 distances=[]
 for p in points:
  ok,q,n,i=skin.closest_point_on_mesh(p)
  assert ok
  distances.append(round((q-p).dot(n)*1000,2))
 print(name,len(points),min(distances),max(distances),sum(d<0 for d in distances))
