"""Sample posterior fascia to anterior pectoral along Z on a 2 mm grid."""
from pathlib import Path
import numpy as np,json,sys
base=Path(sys.argv[1])
def surface(side,file,prefix,sign):
 z=np.full((400,900),-np.inf)
 for i,r in enumerate(json.loads((base/'index.json').read_text())):
  if r['side']!=side or r['file']!=file or not r['key'].startswith(prefix):continue
  v=np.fromfile(base/f'{i}.p','f').reshape(-1,3).astype(float)
  v[:,0]+=400
  v[:,:2]/=2
  for t in v[np.fromfile(base/f'{i}.i','I').reshape(-1,3)]:
   a,b,c=t
   m=np.stack([b[:2]-a[:2],c[:2]-a[:2]])
   if abs(np.linalg.det(m))<1e-8:continue
   l,h=np.ceil(t[:,:2].min(0)).astype(int),np.floor(t[:,:2].max(0)).astype(int)
   xy=np.mgrid[l[0]:h[0]+1,l[1]:h[1]+1].reshape(2,-1).T
   uv=(xy-a[:2])@np.linalg.inv(m)
   ok=(uv>=0).all(1)&(uv.sum(1)<=1)
   x,y=xy[ok].T
   z[x,y]=np.maximum(z[x,y],sign*(a[2]+uv[ok]@(t[1:,2]-a[2])))
 return z*sign
for side in 'DI':
 f=surface(side,'Mammary.glb','PectoralFascia',-1)
 p=surface(side,'ChestF.glb','FMA',1)
 d=(f-p)[np.isfinite(f)&np.isfinite(p)]
 print(side,len(d),np.isfinite(f).sum(),np.round(np.percentile(d,[0,10,50,90,100]),2))
