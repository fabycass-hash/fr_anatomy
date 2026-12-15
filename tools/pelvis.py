"""Index HuBMAP VH_Female v1.2 left and right adnexa and pelvic supports."""
import json,struct,sys,shutil
from pathlib import Path
src=Path(sys.argv[1])
out=[]
for f,labels in {
'Uterus':'Orificio tubárico|Cuerpo uterino|Fondo uterino|Cuernos uterinos|Segmento uterino inferior|Pared posterior|Pared anterior|Cuello uterino|Orificio cervical interno|Orificio cervical externo',
'Vagina':'Vagina|Unión cervicovaginal',
'Ovary_L':'Ovario izquierdo','Ovary_R':'Ovario derecho',
'Fallopian_Tube_L':'Ampolla izquierda|Istmo izquierdo|Fimbrias izquierdas|Infundíbulo izquierdo',
'Fallopian_Tube_R':'Ampolla derecha|Istmo derecho|Fimbrias derechas|Infundíbulo derecho',
'Blood_Vasculature_Uterus':'Arteria uterina izquierda|Arteria uterina derecha|Vena uterina izquierda|Vena uterina derecha',
'Ligaments_Uterus_Ovaries':'Fondo de saco vesicouterino|Ligamento redondo derecho|Ligamento redondo izquierdo|Uterosacro derecho|Uterosacro izquierdo|Cardinal derecho|Cardinal izquierdo|Suspensorio del ovario derecho|Suspensorio del ovario izquierdo|Ligamento propio del ovario izquierdo|Ligamento propio del ovario derecho|Ligamento ancho|Mesosálpinx izquierdo|Mesosálpinx derecho|Mesovario derecho|Mesovario izquierdo'
}.items():
 b=(src/(f+'.glb')).read_bytes()
 names=[o['name'] for o in json.loads(b[20:20+struct.unpack('<I',b[12:16])[0]])['nodes'] if 'mesh' in o]
 assert len(names)==len(labels.split('|'))
 out.extend([f,n,l] for n,l in zip(names,labels.split('|')))
 (Path('docs/models')/(f+'.glb')).write_bytes(b)
Path('docs/pelvis.js').write_text("specimens.push(['Pelvis femenina',"+json.dumps(out,ensure_ascii=False)+"]);")
