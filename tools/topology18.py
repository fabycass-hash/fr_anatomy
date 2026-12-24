"""python tools/topology18.py /tmp/frmesh after mesh_review.mjs.
Count surface components, open perimeter loops and non-manifold edges.
A sealed tip is not an anatomical endpoint. Never infer innervation by proximity.
"""
from pathlib import Path
import json,sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
base=Path(sys.argv[1])
data=json.loads((base/'index.json').read_text())
def components(n,e):
 return connected_components(coo_matrix((np.ones(len(e)),e.T),shape=(n,n)),directed=False)
with open('topology18.tsv','w') as summary,open('boundaries18.tsv','w') as rims:
 print('Archivo','ID','Sistema','Nombre','Lado','Componentes','Contornos_abiertos','Aristas_múltiples','Triángulos_degenerados',sep='\t',file=summary)
 print('Archivo','ID','Sistema','Nombre','Lado','Contorno','Vértices','X_mm','Y_mm','Z_mm','Extensión_máxima_mm',sep='\t',file=rims)
 for i,r in enumerate(data):
  p=np.fromfile(base/f'{i}.p','f').reshape(-1,3)
  t=np.fromfile(base/f'{i}.i','I').reshape(-1,3)
  xyz,m=np.unique(p.round(3),axis=0,return_inverse=True)
  t=np.sort(m.reshape(-1)[t],axis=1)
  keep=(np.diff(t,axis=1)>0).all(axis=1)
  t=t[keep]
  e,count=np.unique(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[0,2]]]),axis=0,return_counts=True)
  nc,labels=components(len(xyz),e)
  nc=len(np.unique(labels[e.flatten()]))
  ids,links=np.unique(e[count==1],return_inverse=True)
  nr,ring=components(len(ids),links.reshape(-1,2))
  details=[r[k] for k in ('file','key','s','n','side')]
  print(*details,nc,nr,sum(count>2),sum(~keep),sep='\t',file=summary)
  if r['s'] in ('ner','car','lin'):
   for k in range(nr):
    a=xyz[ids[ring==k]]
    print(*details,k,len(a),*a.mean(axis=0).round(2),np.ptp(a,axis=0).max().round(2),sep='\t',file=rims)
