"""blender -b -P tools/myology.py -- MuscularSystem100.fbx Translations0.txt"""
import bpy,json,sys,re
from pathlib import Path
source,table=sys.argv[-2:]
tr={}
for line in Path(table).read_text().splitlines():
 a=line.split(';')
 if len(a)>3:tr[a[0].strip('()').lower()]=[a[3],a[1]]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=source)
bpy.ops.object.select_all(action='DESELECT')
data={}
for obj in sorted(list(bpy.context.scene.objects),key=lambda o:o.name):
 if obj.type!='MESH' or not obj.parent:continue
 key=re.sub(r'\.[lr]$','',obj.name).strip('()')
 label,latin=tr.get(key.lower(),['',''])
 if key=='Long head of biceps femoris':label='Cabeza larga del bíceps femoral'
 if not label:continue
 g=obj.parent.name.lower()
 if re.search('bursa|sheath|fascia|septum|retinaculum|tract|linea alba',key,re.I):region='Fascias, bolsas y vainas'
 elif re.search('facial|masticatory|ocular|epicranius|tongue|palate',g):region='Cabeza'
 elif re.search('neck|hyoid|laryngeal|pharyngeal|digastric|suboccipital',g):region='Cuello'
 elif re.search('arm|carpal|hand|brachii|deltoid|rotator cuff|scapulohumeral',g):region='Miembro superior'
 elif re.search('leg|foot|thigh|gluteal|tarsal|hallucis|adductor magnus|latae|digitorum longus',g):region='Miembro inferior'
 elif re.search('back|spinal|trapezius|costarum|longissimus|multifidus|splenius|rotator|iliocostalis',g):region='Dorso'
 else:region='Tórax, abdomen y pelvis'
 side='D' if obj.name.endswith('.r') else 'I' if obj.name.endswith('.l') else ''
 row=data.setdefault(key,[region,label.strip('()'),latin,[]])
 name='MYO'+str(list(data).index(key))+side
 row[3].append([name,side])
 mat=obj.matrix_world.copy();obj.parent=None;obj.matrix_world=mat;obj.name=name;obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(Path('docs/models/Myology.glb').resolve()),use_selection=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
Path('docs/myology.js').write_text('const myology='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
