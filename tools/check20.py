"""Geometric regression tests for replacement surfaces. Blender -b -P tools/check20.py -- /tmp/mesh20c"""
exec(open('tools/fit18.py').read().split('def outside')[0])
from scipy.spatial import cKDTree
import csv
keys=[r['key'] for r in rows if r['file']=='Regions20.glb']
surfaces={}
edges={}
for key in keys:
 p,f=read('Regions20',key)
 b=tree('Regions20',key)
 surfaces[key]=b
 assert not [(i,j) for i,j in b.overlap(b) if i<j and not set(f[i]).intersection(f[j])],key
 e,n=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[0,2]]]),axis=1),axis=0,return_counts=True)
 assert n.max()==2,key
 edges[key]=p[np.unique(e[n==1])]
chain=['ZA138_0','ZA139_0','ZA140_0','ZA141_0','FMA14544','Canal20']
for i,key in enumerate(chain):
 neighbours=[edges[k] for k in chain[max(i-1,0):i+2] if k!=key]
 gap=cKDTree(np.vstack(neighbours)).query(edges[key])[0]
 print(key,len(gap),gap.max())
 assert len(gap) and gap.max()<.01
for a in ['FMA7394','CRICOID']:
 for b in ['FMA7131','ZA153_0','ThyBridge','ThyI','ThyD','ZA21_0','ZA21_1']:
  assert not surfaces[a].overlap(surfaces[b]),(a,b)
p,_=read('Regions20','FMA7394')
c,_=read('Regions20','CRICOID')
print('Vertical gap',c[:,1].min()-p[:,1].max())
assert 0<c[:,1].min()-p[:,1].max()<2
for a,b in [('Internal20','FMA21930'),('Internal20','Canal20'),('CRICOID','FMA7394')]:
 assert not surfaces[a].overlap(surfaces[b]),(a,b)
table=list(csv.reader(open("contacts20.tsv"),delimiter="\t"))
assert len(table)>10000
for row in table[1:]:
 if set(row[1:2]+row[5:6]).intersection(chain+['CRICOID','FMA7394']):
  assert row[4] not in ['ner','car'] and row[8] not in ['ner','car'],row
print('OK',len(keys),'regional meshes')
