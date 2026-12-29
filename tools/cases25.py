"""Compile original Spanish questions. Input is MedPix 2.0 Case_topic.json at SOURCE.
Run python tools/cases25.py /path/to/Case_topic.json. No source text or images are copied.
"""
import json,hashlib,sys
from pathlib import Path
source='https://raw.githubusercontent.com/CHILab1/MedPix-2.0/d3bc431576ec8041114806ec3eb58d75adf45029/MedPix-2-0/Case_topic.json'
raw=Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(raw).hexdigest()=='b9ef5fc1100e7fa94d4cdc82fc18b9db0397be0093ede77c3627dccb0aff9d85'
data=json.loads(raw)
seen=set()
def read(name):
 groups=[]
 for line in Path('curriculum/'+name+'.tsv').read_text().splitlines():
  if line.startswith('#'):
   groups.append([line[1:],[]])
   continue
  stem,answers,why=line.split('|')
  options=answers.split(';')
  assert len(set(options))==len(options)==4 and why and '?' in stem,stem
  if name=='clinical':
   n,stem=stem.split(' ',1)
   r=data[int(n)]
   scans=r['TAC']+r['MRI']
   assert r['U_id'] not in seen and scans and r['Case']['Title']
   assert not seen.intersection(scans)
   seen.update([r['U_id'],*scans])
   ref=[r['U_id'],scans[0],int(n)]
  else:ref=None
  groups[-1][1].append([stem,options,why,ref])
 return groups
clinical=read('clinical')
academic=read('integration')
transfer=read('transfer')[0][1]
assert len(transfer)==35
assert len(clinical)==25 and all(len(c)==10 for _,c in clinical)
assert len(academic)==7 and all(len(c)==10 for _,c in academic)
out='// Generated with tools/cases25.py. Siragusa et al. (2025), doi:10.1007/s41019-025-00297-8\n'
for name,values in [('foundation25',read('foundation')[0][1]),('caseSource25',source),('clinical25',clinical),('academic25',academic),('transfer25',transfer)]:
 out+='const '+name+'='+json.dumps(values,ensure_ascii=False,indent=1)+'\n'
Path('docs/cases25.js').write_text(out)
