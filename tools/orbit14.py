"""Reproject the selected Z-Anatomy specimens into the common atlas frame."""
import bpy
from pathlib import Path
from mathutils import Matrix
models=Path('docs/models').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models/'Myology.glb'))
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.context.scene.objects:
 if obj.name[:-1] in ['MYO291','MYO110','MYO132','MYO161','MYO108','MYO289','MYO138','MYO329']:
  mat=obj.matrix_world.copy()
  obj.parent=None
  obj.matrix_world=Matrix.Translation((0,-.095,0))@Matrix.Diagonal((.975,.975,.958,1))@mat
  obj.name='Orbit'+obj.name[3:]
  obj.select_set(True)
assert len(bpy.context.selected_objects)==16
bpy.ops.export_scene.gltf(filepath=str(models/'Orbit.glb'),use_selection=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
