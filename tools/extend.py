# Blender 4.3 -b -P tools/extend.py -- /path/to/input
import bpy,sys,json,re
from pathlib import Path
from mathutils import Matrix
src=Path(sys.argv[-1]); out=Path('docs/models').resolve()
data=json.loads(Path('docs/atlas-data.js').read_text().split('=',1)[1].strip().rstrip(';'))
cs=[];ps=[]
def reset():bpy.ops.wm.read_factory_settings(use_empty=True)
def export(k):
 bpy.ops.export_scene.gltf(filepath=str(out/(k+'.glb')),use_selection=True,export_materials='NONE',export_normals=False,export_texcoords=False,export_animations=False)
def add(k,en,n,desc,objects,color):
 if not objects:print('MISSING',en);return
 i=len(data['concepts'])+len(cs)
 cs.append(dict(s=k,n=n,d=desc,g='Visible Human Female · HRA' if k in ['rep','teg'] else 'Z-Anatomy · '+en,f=[]))
 for o in objects:
  side='I' if o.name.endswith(('.l','_L')) else 'D' if o.name.endswith(('.r','_R')) else ''
  o.name='FR'+str(len(ps))
  o.select_set(True)
  ps.append(dict(id=o.name,c=i,sd=side,en=en,col=color))
for k,file,rows in [
 ('ner','NervousSystem100',"""White matter of spinal cord|Sustancia blanca medular|Reúne tractos ascendentes y descendentes.
Median|Mediano|Atraviesa el túnel carpiano e inerva el oponente del pulgar.
Ulnar|Cubital|Pasa detrás del epicóndilo medial e inerva los interóseos de la mano.
Radial|Radial|Recorre el surco radial del húmero y participa en la extensión de la muñeca.
Musculocutaneous|Musculocutáneo|Perfora el coracobraquial e inerva el bíceps braquial.
Axillary|Axilar|Rodea el cuello quirúrgico del húmero e inerva el deltoides.
Femoral|Femoral|Pasa bajo el ligamento inguinal e inerva el cuádriceps.
Obturator|Obturador|Atraviesa el conducto obturador e inerva gran parte de los aductores.
Sciatic|Ciático|Sale habitualmente por debajo del piriforme y desciende por el muslo posterior.
Tibial|Tibial|Pasa detrás del maléolo medial y da los nervios plantares.
Common fibular|Fibular común|Rodea el cuello de la fíbula y se divide en sus ramas superficial y profunda.
Deep fibular|Fibular profundo|Inerva el compartimento anterior de la pierna.
Superficial fibular|Fibular superficial|Inerva los fibulares largo y corto.
Sural|Sural|Conduce sensibilidad del borde lateral del pie.
Saphenous|Safeno|Rama sensitiva del femoral para la cara medial de la pierna.
Medial plantar|Plantar medial|Rama del tibial para la porción medial de la planta.
Lateral plantar|Plantar lateral|Inerva los interóseos del pie."""),
 ('car','CardioVascular41',"""Axillary|axilar|Región de la axila
Brachial|braquial|Brazo
Radial|radial|Lado del pulgar en posición anatómica
Ulnar|cubital|Lado del meñique en posición anatómica
Common iliac|ilíaca común|Bifurcación aórtica y confluencia de la cava inferior
External iliac|ilíaca externa|Continuidad con los vasos femorales bajo el ligamento inguinal
Femoral|femoral|Triángulo femoral
Popliteal|poplítea|Fosa posterior de la rodilla
Anterior tibial|tibial anterior|Compartimento anterior de la pierna
Posterior tibial|tibial posterior|Detrás del maléolo medial
Fibular|fibular|Compartimento posterior profundo de la pierna
Dorsalis pedis|dorsal del pie|Continuación de la tibial anterior
Medial plantar|plantar medial|Planta del pie, lado del hallux
Lateral plantar|plantar lateral|Planta del pie, lado del quinto dedo
Cephalic|cefálica|Vena superficial del surco deltopectoral
Basilic|basílica|Vena superficial medial del miembro superior
Great saphenous|safena mayor|Pasa por delante del maléolo medial
Small saphenous|safena menor|Pasa detrás del maléolo lateral""")]:
 reset();bpy.ops.import_scene.fbx(filepath=str(src/(file+'.fbx')))
 objs=list(bpy.context.scene.objects)
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:
  if o.type=='MESH':
   world=o.matrix_world.copy();o.parent=None
   o.matrix_world=Matrix.Translation((0,-.095,0))@Matrix.Diagonal((.975,.975,.958,1))@world
 def match(en):return [o for o in objs if o.type=='MESH' and re.sub(r'\.[lr]$','',o.name)==en]
 for line in rows.splitlines():
  en,n,d=line.split('|')
  if k=='ner':
   if en!='White matter of spinal cord':en+=' nerve';n='Nervio '+n.lower()
   add(k,en,n,d,match(en),'#e7ac35')
  else:
   for suf,prefix,color in [(' artery','Arteria ','#c73a40'),(' vein','Vena ','#3759a4'),(' veins','Venas ','#3759a4')]:
    if match(en+suf):add(k,en+suf,prefix+(' '.join(x+'es' for x in n.split()) if suf==' veins' else n),'Referencia regional · '+d,match(en+suf),color)
 for en,n in ([('Proper palmar digital branches of median nerve','Ramos digitales palmares del mediano'),('Proper palmar digital branches of ulnar nerve','Ramos digitales palmares del cubital'),('Dorsal digital branches of radial nerve','Ramos digitales dorsales del radial'),('Dorsal digital branches of superficial fibular nerve','Ramos digitales del fibular superficial')] if k=='ner' else [('Superficial palmar arch','Arco palmar superficial'),('Proper palmar digital arteries','Arterias digitales palmares propias'),('Common palmar digital arteries','Arterias digitales palmares comunes'),('Dorsal digital arteries of foot','Arterias digitales dorsales del pie'),('Proper plantar digital arteries','Arterias digitales plantares propias')]):
  add(k,en,n,'Distribución distal del miembro. Explora su recorrido en relación con las falanges.',match(en),'#e7ac35' if k=='ner' else '#c73a40')
 export('pns' if k=='ner' else 'vas')
for k,rows in [('teg',[('Skin','Superficie corporal femenina','Referencia exterior del conjunto Visible Human Female.')]),('rep',[('Uterus','Útero','Órgano muscular situado entre vejiga y recto.'),('Vagina','Vagina','Conducto fibromuscular que se extiende desde el cuello uterino hasta el vestíbulo.'),('Ovary','Ovario','Gónada que alberga los folículos ováricos.'),('Fallopian_Tube','Trompa uterina','Su ampolla es el sitio habitual de fecundación.')])]:
 reset()
 for en,n,d in rows:
  old=set(bpy.context.scene.objects)
  for f in sorted(src.glob(en+'*.glb')):bpy.ops.import_scene.gltf(filepath=str(f))
  objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o not in old]
  for o in objs:
   world=o.matrix_world.copy();o.parent=None
   o.matrix_world=Matrix.Translation((.006,-.15,.795) if k=='teg' else (.01,-.16,.79))@world
   if k=='teg':
    bpy.context.view_layer.objects.active=o
    mod=o.modifiers.new('Reduce','DECIMATE');mod.ratio=.055
    bpy.ops.object.modifier_apply(modifier=mod.name)
  add(k,en,n,d,objs,dict(Skin='#d6ad91',Uterus='#c96576',Vagina='#be8179',Ovary='#e7bc76',Fallopian_Tube='#dc929a')[en])
 for o in bpy.context.scene.objects:o.select_set(o.type=='MESH')
 export('fem' if k=='teg' else 'gyn')
Path('docs/extended.js').write_text('ANAT_DATA.concepts.push(...'+json.dumps(cs,ensure_ascii=False)+');ANAT_DATA.parts.push(...'+json.dumps(ps)+');')
