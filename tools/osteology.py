"""blender -b -P tools/osteology.py -- SkeletalSystem100.fbx Translations0.txt
Source model in metres. Label leaders use the four vertices at their bone end.
"""
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import bpy,sys,json
source,table=sys.argv[-2:]
tr={}
for line in Path(table).read_text().splitlines():
 a=line.split(';')
 if len(a)>3:tr[a[0].strip('()').lower()]=[a[3],a[1]]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=source)
objs=bpy.context.scene.objects
bones={44:'Atlas (C1)',45:'Axis (C2)',111:'Ethmoid bone',286:'Mandible',324:'Occipital bone',550:'Vomer',170:'Frontal bone',491:'Temporal bone',288:'Maxilla',206:'Inferior nasal concha bone',251:'Lacrimal bone',313:'Nasal bone',338:'Palatine bone',345:'Parietal bone',457:'Sphenoid bone',554:'Zygomatic bone',195:'Hyoid bone',194:'Humerus',129:'Femur',515:'Tibia',387:'Radius',66:'Clavicle',531:'Ulna',130:'Fibula',406:'Scapula',188:'Hip bone',46:'Body of sternum',287:'Manubrium of sternum',453:'Sixth rib',504:'Vertebra L3',400:'Sacrum',490:'Talus',56:'Calcaneus',160:'Vertebra C4',106:'Vertebra T8',506:'Third metacarpal bone',507:'Third metatarsal bone',83:'Cuboid bone'}
visceral='Visceral' in source
if visceral:bones={249:'Kidney',545:'Urinary bladder',470:'Stomach',265:'Liver',341:'Pancreas',173:'Gallbladder',30:'Suprarenal gland',500:'Testis',17:'Superior lobe of right lung',4:'Inferior lobe of right lung',16:'Superior lobe of left lung',3:'Inferior lobe of left lung',6:'Middle lobe of right lung'}
asset='OrganRefs' if visceral else 'Osteology'
result={};meshes=[];trees={}
def coords(v):return [round(v.x,6),round(v.z,6),round(-v.y,6)]
def center(vertices):return sum(vertices,Vector())/len(vertices)
for i,name in bones.items():
 for suffix in ([''] if name in objs else ['.r','.l']):
  obj=objs[name+suffix]
  sd={'':'','.'+'r':'D','.l':'I'}[suffix]
  meshname='Bone'+str(i)+sd
  meshes.append((obj,meshname))
  vertices=[obj.matrix_world@v.co for v in obj.data.vertices]
  tree=BVHTree.FromPolygons(vertices,[p.vertices[:] for p in obj.data.polygons])
  trees[i,sd]=tree
  rows=result.setdefault(i,{})
  for label in obj.children:
   if label.type!='EMPTY' or not label.name.endswith(('.t','.s')):continue
   en=label.name[:-2]
   if en.startswith('(') and en.endswith(')'):en=en[1:-1]
   # Inconsistent laterality for segment II. Keep the independent HRA segment dissection.
   if i==265 and 'segment' in en.lower():continue
   if en.lower() in (name.lower(),'vertebra','rib','sternum','intervertebral foramen','greater sciatic foramen','lesser sciatic foramen'):continue
   lead=next((v for v in label.children if v.type=='MESH' and len(v.data.vertices)==8),None)
   if not lead:continue
   pts=[lead.matrix_world@v.co for v in lead.data.vertices]
   start,end=center(pts[:4]),center(pts[4:])
   if (end-label.matrix_world.translation).length<(start-label.matrix_world.translation).length:start,end=end,start
   pos,normal,_,dist=tree.find_nearest(end)
   if dist>.005 and 'foramen' not in en.lower():continue
   title,latin=tr.get(en.lower().strip('()'),[en,''])
   row=rows.setdefault(en,dict(name=title or en,latin=latin,points={}))
   if sd in row['points']:continue
   direction=(start-end).normalized()
   if not direction.length:direction=normal
   row['points'][sd]=[coords(end),coords(direction),round(dist*1000,2)]
bpy.ops.object.select_all(action='DESELECT')
for o,n in meshes:
 mat=o.matrix_world.copy();o.parent=None;o.matrix_world=mat;o.name=n;o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(Path('docs/models/'+asset+'.glb').resolve()),use_selection=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
Path('docs/'+asset.lower()+'.js').write_text('const '+asset.lower()+'='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
