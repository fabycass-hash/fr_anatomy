"""Run blender -b -P tools/skin-preview.py from project root."""
import bpy
from pathlib import Path
models=Path('docs/models').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(models/'fem.glb'))
for obj in bpy.context.scene.objects:
 if obj.type=='MESH':
  obj.name='VH_F_skin'
  group=obj.vertex_groups.new(name='Protect')
  group.add([v.index for v in obj.data.vertices if abs(v.co.x)>.38 or v.co.y<-.08],1,'REPLACE')
  mod=obj.modifiers.new('Overview','DECIMATE')
  mod.ratio=.18
  mod.vertex_group=group.name
  mod.invert_vertex_group=True
  mod.vertex_group_factor=10
bpy.ops.export_scene.gltf(filepath=str(models/'SkinPreview.glb'),export_apply=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
