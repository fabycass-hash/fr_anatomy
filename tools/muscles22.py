"""Blender, millimetres in assembled coordinates. Source Z-Anatomy regional meshes."""
exec(open('tools/fit18.py').read().split('def outside')[0])
reset()
skins=[tree('teg','FMA7163'),tree('fem')]

def conform(points,skin,width):
 # Extend inward corrections to neighbouring vertices through a smooth spatial field.
 from mathutils.kdtree import KDTree
 grid=np.unique(np.rint(points/width*3),axis=0)*width/3
 kd=KDTree(len(grid))
 for i,q in enumerate(grid):kd.insert(q,i)
 kd.balance()
 field=np.zeros_like(grid)
 for step in range(5):
  forces=np.zeros_like(grid)
  for i,x in enumerate(grid+field):
   q,n,_,d=skin.find_nearest(Vector(x))
   forces[i]=-np.array(n)*max(0,n.dot(Vector(x)-q)+1.5)
  field+=smooth(grid,kd,forces,width)
 return points+smooth(points,kd,field,width)
def smooth(points,kd,field,w):
 result=[]
 for x in points:
  near=kd.find_range(x,w*1.6)
  ids=[i for _,i,d in near]
  a=np.array([np.exp(-2*(d/w)**2) for _,i,d in near])
  result.append(a@field[ids]/a.sum())
 return np.array(result)
for skin,name in zip(skins,['Muscles22','MusclesF22']):
 reset()
 groups={}
 for src,d,i in [(47,33581,33583),(20,33586,33587),(324,33584,33585),(198,45739,45740),(178,46761,46762),(85,46759,46760),(54,46768,46768)]:
  for side,key in zip('DI',[d,i]):
   p,f=read('Myology','MYO'+str(src)+side)
   p=p*[.968,.96,.968]+[0,0,98]
   groups.setdefault(14 if src in [20,47,324] else 10 if src==198 else 6,[]).append((key,p,f))
 halves=[]
 for width,items in groups.items():
  fitted=conform(np.vstack([p for k,p,f in items]),skin,width)
  for key,p,f in items:
   p,fitted=fitted[:len(p)],fitted[len(p):]
   if key==46768:halves.append((p,f))
   else:add('FMA'+str(key),p,f)
 (a,u),(b,v)=halves
 add('FMA46768',np.vstack([a,b]),np.vstack([u,v+len(a)]))
 save(name)
