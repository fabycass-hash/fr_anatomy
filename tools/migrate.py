"""Run from repository root with the adjacent sciencegame_trivia checkout."""
from pathlib import Path
from collections import Counter
import json,hashlib
src=Path('../sciencegame_trivia/web')
out=Path('docs')
def read(f):return (src/f).read_text()
items=json.loads(read('data.js').split('const bank=')[1].split(';const catalog=')[0])
bank=[q for q in items if q[0].startswith('Anatomía') or q[0] in ('Lámina','Yincana','Atlas') or q[0]=='Profundización' and q[11]!='Biología' or q[0]=='Laboratorio visual' and q[1]=='Anatomía']
assert all(len(set(q[3]))==4 for q in bank)
def save(file,name,obj):
 (out/file).write_text('const '+name+'='+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+';')
save('questions.js','bank',bank)
media=json.loads(read('lab-media.js').split('=',1)[1].rstrip(';\n'))
keys={q[5]['lab'] for q in bank if q[0]=='Laboratorio visual'}
save('lab-media.js','labMedia',{k:media[k] for k in sorted(keys)})
for name in ['font.woff2','volume.js','atlas-media.js','pdf.js','pdf-license.txt','reader.js','pathology.js']:
 (out/name).write_bytes((src/name).read_bytes())
def extract(f,a,b=None):
 s=read(f)
 return s[s.index(a):s.index(b) if b else None]
(out/'visual.js').write_text(extract('body.js','function renderPlate','let atlasRows')+extract('academic.js','function visual','function helix')+extract('lab.js','function labFigure'))
s=read('style.css')
(out/'visual.css').write_text('\n'.join(line for line in s.splitlines() if line.startswith(('.labFrame','.pinBoard','.plate','.labScroll','#surface','#netView','#readerNav','.scan'))))
(out/'licenses.txt').write_text(read('licenses.txt'))
Path('migration.json').write_text(json.dumps(dict(total=len(bank),families=Counter(q[0] for q in bank),sha256=hashlib.sha256((out/'questions.js').read_bytes()).hexdigest()),ensure_ascii=False,indent=2))
