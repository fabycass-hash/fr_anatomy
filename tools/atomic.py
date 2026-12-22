"""Pack resolved heavy atoms of the DNA duplex and actin chain A."""
import sys,json
from pathlib import Path
import numpy as np
def pack(path,dna):
 rows=[]
 for line in Path(path).read_text().splitlines():
  if not line.startswith('ATOM  ') or line[16] not in ' A' or not dna and line[21]!='A':continue
  name=line[12:16].strip()
  if name[0] not in 'CONPS':continue
  rows.append([line[21],line[17:20].strip(),line[22:27].strip(),name,*[float(line[i:i+8]) for i in (30,38,46)]])
 xyz=np.array([r[4:] for r in rows])
 xyz-=xyz.mean(axis=0)
 axes=np.linalg.svd(xyz,full_matrices=False)[2].T
 if np.linalg.det(axes)<0:axes[:,2]*=-1
 xyz=xyz@axes
 xyz-=(xyz.max(axis=0)+xyz.min(axis=0))/2
 scale=1.02/np.abs(xyz).max()
 for row,p in zip(rows,xyz):row[4:]=(p*scale).round(5).tolist()
 print(path,len(rows))
 return dict(rows=rows,scale=scale)
Path('docs/atomic.js').write_text('const atomicModels='+json.dumps(dict(dna=pack(sys.argv[1],True),actin=pack(sys.argv[2],False)),separators=(',',':'))+'\n')
