"""Rank open contours for review. Distances to vertices are upper bounds, never functional labels."""
import csv,json,sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
base=Path(sys.argv[1])
rows=json.loads((base/'index.json').read_text())
models=json.loads((base/'assembled.json').read_text())
rims={}
with open('boundaries18.tsv') as f:
 for file,key,system,name,side,j,n,x,y,z,width in list(csv.reader(f,delimiter='\t'))[1:]:
  rims.setdefault((file,key),[]).append((j,[float(x),float(y),float(z)],float(width)))
def points(i):
 return np.fromfile(base/f'{i}.p','f').reshape(-1,3)
with open('terminaciones20.tsv','w') as out:
 def emit(*row):print(*row,sep='\t',file=out)
 emit('Modelo','Sistema','ID','Estructura','Lado','Borde','Diámetro_caja_mm','Vecino_del_sistema','ID_vecino','Centro_a_vértice_mm','Estado')
 for sex,ids in models.items():
  for system in ['ner','car','lin']:
   ii=[i for i in ids if rows[i]['s']==system]
   xyz=[points(i) for i in ii]
   owner=np.repeat(ii,[len(p) for p in xyz])
   tree=cKDTree(np.vstack(xyz))
   for i in ii:
    r=rows[i]
    label=[sex,system,r['key'],r['n'],r['side']]
    ends=rims.get((r['file'],r['key']),[])
    if not ends:emit(*label,'','','','','','Sin contorno abierto')
    for j,c,w in ends:
     k=8
     while True:
      d,idx=tree.query(c,k=k)
      valid=np.flatnonzero(owner[idx]!=i)
      if len(valid):break
      k=min(k*2,len(owner))
     h=valid[0]
     near=rows[owner[idx[h]]]
     emit(*label,j,w,near['n'],near['key'],round(d[h],3),'Revisar territorio y función')
