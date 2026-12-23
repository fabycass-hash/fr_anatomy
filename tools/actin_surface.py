"""Align 1ATN heavy atoms with the C-alpha trace and generate a van der Waals envelope."""
import base64,json
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
def read(name):
 return json.loads(Path('docs/'+name+'.js').read_text().split('=',1)[1].strip().rstrip(';'))
proteins=read('proteins')
atomic=read('atomic')
a=atomic['actin']
p=proteins['actin']
x=np.array([r[4:] for r in a['rows']])/a['scale']
ca=[i for i,r in enumerate(a['rows']) if r[3]=='CA']
assert [(a['rows'][i][0],a['rows'][i][2]) for i in ca]==[(r[0],r[2]) for r in p['atoms']]
y=np.array([r[3:] for r in p['atoms']])/p['scale']
x-=x[ca].mean(axis=0)
u,_,vt=np.linalg.svd(x[ca].T@(y-y.mean(axis=0)))
assert np.linalg.det(u@vt)>0
x=x@u@vt+y.mean(axis=0)
assert np.max(abs(x[ca]-y))<.002
for r,v in zip(a['rows'],x):r[4:]=(v*p['scale']).round(6).tolist()
a['scale']=p['scale']
step=.91
low=x.min(axis=0)-4
field=np.full(np.ceil((x.max(axis=0)+4-low)/step).astype(int),5,dtype=np.float32)
for row,point in zip(a['rows'],x):
 radius=dict(C=1.7,O=1.52,N=1.55,S=1.8)[row[3][0]]
 q=(point-low)/step
 sl=tuple(slice(i-3,i+4) for i in np.rint(q).astype(int))
 d=sum((grid-c)**2 for grid,c in zip(np.ogrid[sl],q))
 field[sl]=np.minimum(field[sl],np.sqrt(d)*step-radius)
v,f,_,_=marching_cubes(field,0,gradient_direction='descent')
v=(v*step+low)*p['scale']
print(len(v),abs(v).max())
assert len(v)<65536 and abs(v).max()<1.24
def encode(a):return base64.b64encode(a.tobytes()).decode()
p.update(verts=encode(np.round(v*26000).astype('<i2')),faces=encode(f.astype('<u2')),nearest=encode(cKDTree(y*p['scale']).query(v)[1].astype('<u2')))
print(len(v),len(f))
for key,data,name in [('atomic',atomic,'atomicModels'),('proteins',proteins,'proteins')]:
 Path('docs/'+key+'.js').write_text('const '+name+'='+json.dumps(data,separators=(',',':'))+'\n')
