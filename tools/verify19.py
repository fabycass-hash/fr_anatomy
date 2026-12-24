"""Blender -b -P tools/verify19.py -- /tmp/mesh19 after mesh_review.mjs."""
exec(open('tools/fit18.py').read().split('def outside')[0])
def length(c):return np.linalg.norm(np.diff(c,axis=0),axis=1).sum()
p,f=read('Visceral','ZA165_0')
a,_=read('uri','FMA19667')
from scipy.spatial import cKDTree
assert cKDTree(a).query(p)[0].max()<.01
c=p.reshape(-1,12,3).mean(1)
def distance(file,key,pt):return tree(file,key).find_nearest(pt)[3]
d=distance('rep','FMA18247',c[0])
print('M',length(c),d,distance('uri','FMA15900',c[-1]))
assert d<.1 and 159.8<length(c)<160.1 and distance('uri','FMA15900',c[-1])<.1
p,f=read('FemaleUrinary','FMA19667')
# Recover ring centres from y-ordered rows, skipping the two caps.
c=p.reshape(-1,14,3).mean(1)
c=c[np.argsort(c[:,1])]
print('F',length(c),c[0],c[-1],distance('FemaleUrinary','FMA15900',c[-1]))
assert 35<length(c)<35.6 and distance('FemaleUrinary','FMA15900',c[-1])<.1
for suffix,kidney in [('1','4'),('2','5')]:
 t=tree('FemaleUrinary','FMA720'+kidney)
 p,_=read('FemaleUrinary','FMA1557'+suffix)
 gap=min(t.find_nearest(x)[3] for x in p)
 print('Renal',suffix,gap)
 assert gap<.25
