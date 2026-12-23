"""Rebuild trunk and limb junctions from the same Z-Anatomy specimen as their branches.
Run Blender with -- path/to/z-anatomy path/to/parts.json
"""
from pathlib import Path
from mathutils import Matrix
import bpy,sys,json
src=Path(sys.argv[-2])
parts=json.loads(Path(sys.argv[-1]).read_text())
metadata={}
for prefix,file in [('Cardio','VascularRoutes'),('Nervous','Plexus')]:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.fbx(filepath=str(next(src.glob(prefix+'*.fbx'))))
 bpy.ops.object.select_all(action='DESELECT')
 objects={o.name.lower():o for o in bpy.context.scene.objects if o.type=='MESH'}
 transforms={k:o.matrix_world.copy() for k,o in objects.items()}
 def take(names,key):
  batch=[]
  for name in names:
   o=objects[name.lower()]
   mat=transforms[name.lower()];o.parent=None
   o.matrix_world=Matrix.Translation((0,-.095,0))@Matrix.Diagonal((.975,.975,.958,1))@mat
   o.select_set(True);batch.append(o)
  if len(batch)>1:
   bpy.context.view_layer.objects.active=batch[0]
   bpy.ops.object.join()
  batch[0].name=key
  bpy.ops.object.select_all(action='DESELECT')
  metadata[key]=names
 if prefix=='Cardio':
  for p in parts:
   if not p['id'].startswith('FMA') or p['c'] not in [209,463,483,396,482,205,395,74,2,73,462,124,216,125,217,75,42,41,90,48,72,474,486,49,219,475,59]:continue
   name=p['en'].lower()
   if name not in objects and p['sd']:name=name.split(' ',1)[1]+('.r' if p['sd']=='D' else '.l')
   names={209:['Inferior vena cava (abdominal part)','Inferior vena cava (thoracic part)'],90:['Thoracic aorta','Abdominal aorta'],48:['Brachiocephalic trunk'],41:['Aortic arch'],59:['Coeliac trunk']}.get(p['c'],[name])
   take(names,p['id'])
 else:
  for i,level in enumerate(('superior','middle','inferior')):
   for direction in ('Anterior','Posterior'):
    for side,suffix in [('D','.r'),('I','.l')]:
     take([direction+' division of '+level+' trunk of brachial plexus'+suffix],direction+str(i)+side)
 for key in metadata:
  if key in bpy.context.scene.objects:bpy.context.scene.objects[key].select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(Path('docs/models',file+'.glb').resolve()),use_selection=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
Path('docs/routes15.js').write_text('const routeSources='+json.dumps(metadata,ensure_ascii=False)+';\n')
