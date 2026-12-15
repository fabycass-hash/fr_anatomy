"""blender -b -P tools/systems.py -- folder of Z-Anatomy FBX files"""
from pathlib import Path
from mathutils import Matrix
import bpy,sys,json,re
src=Path(sys.argv[-1]);rows=[];groups={}
for line in Path('tools/regions.txt').read_text().splitlines():
 if line.startswith('#'):k,g=line[1:].split('|');continue
 en,n,d=line.split('|')
 groups.setdefault({'car':'Cardio','ner':'Nerv','lin':'Lymph','skin':'Regions'}.get(k,'Visceral'),[]).append((k,g,en,n,d))
# Preserve published concept IDs when extending any of the source files.
order = [line.split('|')[0] for line in Path('tools/regions.txt').read_text().splitlines() if not line.startswith('#')]
legacy = set(order[:227])
ordered = [row[2] for items in groups.values() for row in items if row[2] in legacy] + order[227:]
assert len(ordered) == len(set(ordered))
for prefix,items in groups.items():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.fbx(filepath=str(next(src.glob(prefix+'*.fbx'))))
 objs=list(bpy.context.scene.objects)
 bpy.ops.object.select_all(action='DESELECT')
 for k,g,en,n,d in items:
  ids=[]
  for o in objs:
   if o.type!='MESH' or re.sub(r'\.[lr]$','',o.name)!=en:continue
   side='I' if o.name.endswith('.l') else 'D' if o.name.endswith('.r') else ''
   mat=o.matrix_world.copy();o.parent=None
   o.matrix_world=Matrix.Translation((0,-.095,0))@Matrix.Diagonal((.975,.975,.958,1))@mat
   o.name='ZA%d_%d'%(ordered.index(en),len(ids))
   ids.append([o.name,side]);o.select_set(True)
  assert ids,en
  rows.append([k,g,en,n,d,ids])
 bpy.ops.export_scene.gltf(filepath=str(Path('docs/models',prefix+'.glb').resolve()),use_selection=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
rows.sort(key=lambda row:ordered.index(row[2]))
Path('docs/regions.js').write_text('const regionalData='+json.dumps(rows,ensure_ascii=False)+';')
