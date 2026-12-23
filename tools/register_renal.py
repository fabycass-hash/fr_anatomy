"""Rigid kidney registration to paired BodyParts3D bounding-box centres in mm.
Run once on the output of female15.py with blender -b -P tools/register_renal.py.
Blend the translation down each ureter. No change to bladder or urethra.
"""
import bpy
from pathlib import Path
from mathutils import Vector
path=Path('docs/models/FemaleUrinary.glb').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(path))
for kidney,ureter,target in [('7204','15571',(-65,-71.5,1051)),('7205','15572',(55,-74.5,1066.5))]:
 obj=bpy.data.objects['FMA'+kidney]
 centre=obj.matrix_world@(sum((Vector(p) for p in obj.bound_box),Vector())/8)
 shift=Vector(target)/1000-centre
 for part in (obj,bpy.data.objects['FMA'+ureter]):
  delta=part.matrix_world.to_3x3().inverted()@shift
  for v in part.data.vertices:
   t=1 if part==obj else min(1,max(0,((part.matrix_world@v.co).z-.835)/.135))
   v.co+=delta*t*t*(3-2*t)
bpy.ops.export_scene.gltf(filepath=str(path),export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
