"""Generate the local atlas index from the original HuBMAP v1.2 GLB directory."""
import json,struct,shutil,sys
from pathlib import Path
source=Path(sys.argv[1])
groups=[
('Ojo izquierdo',[
('Eye_L','Conjuntiva palpebral inferior|Conjuntiva palpebral superior|Conjuntiva bulbar|Ora serrata|Limbo esclerocorneal|Pupila (abertura)|Córnea|Cuerpo ciliar|Músculo ciliar|Malla trabecular|Humor acuoso|Canal de Schlemm|Coroides|Iris|Cristalino|Humor vítreo|Zónula ciliar|Procesos ciliares|Retina|Fóvea|Mácula lútea|Disco óptico|Esclera'),
('Muscles_Eye_L','Oblicuo superior|Recto lateral|Oblicuo inferior|Recto inferior|Recto superior|Elevador del párpado superior|Recto medial'),
('Nerves_of_Eye_L','Nervio óptico|Duramadre')]),
('Corazón',[('Heart','Tabique interventricular|Aurícula izquierda|Ventrículo izquierdo|Aurícula derecha|Ventrículo derecho|Papilar anterior|Papilar anterolateral|Papilar medial|Papilar posterior|Papilar posteromedial|Válvula aórtica|Válvula pulmonar|Válvula mitral|Válvula tricúspide')]),
('Riñón izquierdo',[('Kidney_L','Cápsula renal|Hilio renal|'+''.join('Pirámide renal '+i+'|' for i in 'ABCDEFGHIJK')+'Columna renal|Corteza externa')]),
('Páncreas',[('Pancreas','Cola|Cuerpo|Proceso unciforme|Cabeza|Cuello'),('Ducts_of_Pancreas','Ampolla hepatopancreática|Conducto pancreático dorsal|Colédoco|Conducto pancreático ventral')]),
('Hígado',[('Liver','Impresión gástrica|Impresión suprarrenal|Impresión renal|Impresión duodenal|Impresión esofágica|Porta hepático|Impresión cólica|Cápsula|Área desnuda|Superficie diafragmática|Segmento anterolateral izquierdo|Segmento superomedial izquierdo A|Segmento superomedial izquierdo B|Segmento inferomedial izquierdo|Lóbulo cuadrado|Segmento anterosuperior derecho|Segmento posteroinferior derecho|Segmento posterosuperior derecho|Segmento anteroinferior derecho|Lóbulo caudado|Ligamento coronario|Ligamento falciforme|Ligamento triangular|Ligamento venoso|Ligamento redondo|Ligamento hepatoduodenal')]),
('Vesícula y vías biliares',[('Gallbladder','Vesícula biliar'),('Biliary_Tree','Conducto hepático derecho|Conducto hepático izquierdo|Conducto hepático común|Ampolla hepatopancreática|Conducto pancreático dorsal|Colédoco|Conducto pancreático ventral|Conducto cístico')]),
('Intestino delgado',[('Small_Intestine','Duodeno superior|Ampolla duodenal|Duodeno descendente|Esfínter de la ampolla hepatopancreática|Duodeno ascendente|Duodeno horizontal|Yeyuno|Íleon|Íleon terminal')]),
('Bazo',[('Spleen','Superficie gástrica|Superficie diafragmática|Superficie cólica|Hilio esplénico|Superficie renal')]),
('Vejiga',[('Urinary_Bladder','Cúpula vesical|Músculo liso del cuello|Base vesical|Trígono|Orificio ureteral derecho|Orificio ureteral izquierdo')]),
('Timo',[('Thymus','Lóbulo izquierdo|Lóbulo derecho')]),
('Rodilla izquierda',[('Knee_L','Meniscos|Fémur|Fosa intercondílea|Entesis del cruzado anterior|Entesis del cruzado posterior|Superficie pericondral lateral|Entesis epicondílea lateral|Entesis epicondílea medial|Surco troclear|Superficie pericondral medial|Cartílago articular|Cóndilo medial inferior|Cóndilo lateral inferior|Cóndilo lateral frontal|Extremo distal del cóndilo medial|Cóndilo lateral superior|Cóndilo medial superior|Rótula|Tibia|Fíbula'),('Ligaments_Knee_L','Ligamento anterolateral|Colateral fibular|Ligamento patelar|Colateral tibial|Cruzado anterior|Cruzado posterior')]),
('Pulmones y vía aérea',[('Lung','Hilio izquierdo|Hilio superior izquierdo|Lingular superior|Anterior izquierdo|Apical izquierdo|Posterior izquierdo|Lingular inferior|Superior izquierdo|Basal posterior izquierdo|Basal anterior izquierdo|Basal lateral izquierdo|Basal medial izquierdo|Hilio inferior izquierdo|Hilio derecho|Basal medial derecho|Basal posterior derecho|Basal anterior derecho|Basal lateral derecho|Superior derecho|Hilio inferior derecho|Medial derecho|Lateral derecho|Hilio medio derecho|Anterior derecho|Apical derecho|Posterior derecho|Hilio superior derecho|Corniculado izquierdo|Corniculado derecho|Aritenoides derecho|Aritenoides izquierdo|Carina|Cartílago tiroides|Cartílago traqueal|Cricoides|Cartílago epiglótico|Bronquio principal izquierdo|Bronquio lobar superior izquierdo|Bronquio lobar inferior izquierdo|Bronquio basal anterior izquierdo|Bronquio lingular superior|Bronquio apical izquierdo|Bronquio basal posterior izquierdo|Bronquio basal medial izquierdo|Bronquio superior izquierdo|Bronquio anterior izquierdo|Bronquio posterior izquierdo|Bronquio basal lateral izquierdo|Bronquio lingular inferior|Bronquio principal derecho|Bronquio lobar medio derecho|Bronquio lobar superior derecho|Bronquio lobar inferior derecho|Bronquio basal anterior derecho|Bronquio basal medial derecho|Bronquio apical derecho|Bronquio basal posterior derecho|Bronquio medial derecho|Bronquio lateral derecho|Bronquio anterior derecho|Bronquio basal lateral derecho|Bronquio superior derecho|Bronquio posterior derecho|Cartílago bronquial|Tráquea')])]
result=[]
for title,files in groups:
 pieces=[]
 for key,labels in files:
  f=source/(key+'.glb')
  data=f.read_bytes()
  nodes=json.loads(data[20:20+struct.unpack('<I',data[12:16])[0]])['nodes']
  names=[o['name'] for o in nodes if 'mesh' in o]
  assert len(names)==len(labels.split('|')),key
  for name,label in zip(names,labels.split('|')):pieces.append([key,name,label])
  shutil.copyfile(f,Path('docs/models')/f.name)
 result.append([title,pieces])
Path('docs/organs.js').write_text('const specimens='+json.dumps(result,ensure_ascii=False)+';')
