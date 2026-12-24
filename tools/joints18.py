"""blender -b -P tools/joints18.py -- folder_of_Z_Anatomy_FBX"""
import bpy,sys,json
from pathlib import Path
from mathutils import Matrix
src=Path(sys.argv[-1])
def load(file):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.fbx(filepath=str(src/file))
 bpy.ops.object.select_all(action='DESELECT')
def move(en,key):
 o=bpy.data.objects[en]
 mat=o.matrix_world.copy()
 o.parent=None
 o.matrix_world=Matrix.Translation((0,-.095,0))@Matrix.Diagonal((.975,.975,.958,1))@mat
 o.name=key;o.select_set(True)
def save(key):
 bpy.ops.export_scene.gltf(filepath=str(Path('docs/models',key+'.glb').resolve()),export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False,use_selection=True,export_apply=True)
load('Joints.fbx')
regions=[]
for line in Path('tools/joints18.txt').read_text().splitlines():
 en,n=line.split('|')
 if en.startswith('@'):
  regions.append([en[1:],list(map(int,n.split(','))) if n else [],[]])
  continue
 code='J'+str(len(regions))+'_'+str(len(regions[-1][2]))
 for suffix,side in [('.r','D'),('.l','I')]:move(en+suffix,code+side)
 regions[-1][2].append([code,en,n])
save('art')
Path('docs/joints18.js').write_text('const jointRegions='+json.dumps(regions,ensure_ascii=False,indent=1)+'\n')
load('Skeletal.fbx')
move('Cricoid cartilage','CRICOID')
save('Cricoid')
# Pair articulations with bones from the same FBX frame, preserving FMA lookup keys.
load('Skeletal.fbx')
for name,num in [('Clavicle',13322),('Scapula',13395),('Humerus',23130),('Radius',23464),('Ulna',23467),('Femur',24474),('Tibia',24477),('Fibula',24480),('Patella',24486),('Hip bone',16586),('Talus',24482),('Calcaneus',24497),('Scaphoid bone',24435),('Lunate bone',24437),('Triquetrum bone',24439),('Temporal bone',52738)]:
 for j,suffix in enumerate(['.r','.l']):move(name+suffix,'FMA'+str(num+j))
move('Mandible','FMA52748')
save('JointBones')
