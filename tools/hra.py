"""Index additional HuBMAP v1.2 meshes. Pass the original v1.2 directory."""
import json,struct,sys,shutil
from pathlib import Path
src=Path(sys.argv[1])
rows=[]
def add(key,group,labels):
 f=src/(key+'.glb')
 b=f.read_bytes()
 names=[n['name'] for n in json.loads(b[20:20+struct.unpack('<I',b[12:16])[0]])['nodes'] if 'mesh' in n]
 assert len(names)==len(labels.split('|')),key
 index=key.split('_F_')[1]
 shutil.copyfile(f,'docs/models/'+index+'.glb')
 rows.append([index,group,list(zip(names,labels.split('|')))])
add('SBU_F_Intestine_Large','Intestino grueso','Flexura hepática|Colon transverso|Colon ascendente|Apéndice vermiforme|Colon descendente|Válvula ileocecal|Ciego|Recto|Colon sigmoide|Flexura esplénica')
add('NIH_F_Lymph_Node','Ganglio linfático','Vaso linfático aferente|Cápsula ganglionar|Folículos linfáticos|Vaso linfático eferente|Médula del ganglio|Paracorteza|Vasos sanguíneos ganglionares')
add('VH_F_Pelvis','Pelvis ósea','Sacro|Cóccix|Pubis esponjoso izquierdo|Pubis esponjoso derecho|Pubis compacto derecho|Pubis compacto izquierdo|Ilion compacto derecho|Ilion compacto izquierdo|Ilion esponjoso izquierdo|Ilion esponjoso derecho|Isquion compacto derecho|Isquion compacto izquierdo|Isquion esponjoso derecho|Isquion esponjoso izquierdo')
add('VH_F_Spinal_Cord','Médula espinal','|'.join('Segmento medular '+p+str(n) for p,nums in [('C',range(1,9)),('T',[1,2,3,4,5,7,8,6,9,10,11,12]),('L',range(1,6)),('S',range(1,5))] for n in nums))
def vessels(key,group,labels):add('VH_F_Blood_Vasculature_'+key,group,labels)
vessels('Heart',1,'Vena pulmonar superior izquierda|Vena pulmonar inferior derecha|Vena pulmonar superior derecha|Vena pulmonar inferior izquierda|Seno coronario|Vena cardíaca magna|Vena cardíaca media|Vena oblicua de la aurícula izquierda|Vena marginal izquierda|Vena posterior del ventrículo izquierdo|Vena cardíaca anterior|Vena cardíaca menor|Vena cava superior|Cava inferior A|Cava inferior B|Arteria interventricular anterior|Arteria circunfleja izquierda|Rama diagonal de la interventricular anterior|Arteria coronaria izquierda|Rama marginal izquierda|Interventricular posterior de la circunfleja|Rama ventricular posterior izquierda|Arteria coronaria derecha|Arteria marginal derecha|Arteria pulmonar izquierda|Tronco pulmonar|Arteria pulmonar derecha|Arco aórtico|Aorta ascendente|Aorta descendente A|Aorta descendente B|Carótida común izquierda A|Carótida común izquierda B|Subclavia izquierda A|Subclavia izquierda B|Tronco braquiocefálico B|Tronco braquiocefálico A')
vessels('Gallbladder',5,'Arteria cística|Vena cística')
vessels('Spleen',7,'Arteria esplénica|Vena esplénica')
vessels('Liver',4,'Rama hepática media de la hepática izquierda|Arteria hepática propia|Arteria hepática derecha|Arteria hepática común|Rama posterior de la hepática derecha|Rama anterior de la hepática derecha|Arteria hepática izquierda|Vena porta hepática|Vena hepática media|Vena hepática izquierda|Vena hepática derecha|Rama derecha de la porta|Rama izquierda de la porta')
vessels('Large_Intestine',13,'Vena mesentérica superior|Vena rectal superior|Vena ilíaca común izquierda|Vena ilíaca común derecha|Vena cólica izquierda|Vena cólica derecha|Vena ileocólica|Vena cólica media|Vena rectal inferior izquierda|Vena rectal inferior derecha|Vena ilíaca interna izquierda|Vena ilíaca interna derecha|Vena pudenda interna izquierda|Vena pudenda interna derecha|Vena rectal media izquierda|Vena rectal media derecha|Vena sigmoidea A|Vena sigmoidea C|Vena sacra media|Vena sigmoidea B|Vena pancreaticoduodenal inferior|Vena mesentérica inferior|Arteria cólica izquierda|Arteria cólica derecha|Arteria ileocólica|Arteria cólica media|Tronco celíaco|Arteria rectal superior|Arteria mesentérica superior|Arteria mesentérica inferior|Arteria marginal de Drummond|Arteria sigmoidea C|Arteria sigmoidea B|Arteria sigmoidea A')
vessels('Kidney','Vasos renales','Arteria renal derecha|Arteria renal izquierda|Vena renal izquierda|Vena renal derecha')
vessels('Eye','Vasos orbitarios','Vena oftálmica inferior izquierda|Vena oftálmica superior izquierda|Vena central de la retina izquierda|Vena oftálmica izquierda|Vena oftálmica superior derecha|Vena oftálmica derecha|Vena central de la retina derecha|Vena oftálmica inferior derecha|Arteria central de la retina derecha|Arteria oftálmica derecha|Arteria oftálmica izquierda|Arteria central de la retina izquierda')
Path('docs/hra.js').write_text('const extraSpecimens='+json.dumps(rows,ensure_ascii=False)+';\n')
