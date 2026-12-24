"""Blender -b -P tools/regions21.py -- /tmp/mesh20d. Educational surfaces in atlas mm."""
exec(open('tools/regions20.py').read().split('\nreset()')[0])
reset()
# Keep the posterior pharyngeal wall separate from the anterior oral lining.
p,f=read('Visceral','ZA152_0')
x,y,z=p.T.copy()
p[:,0]*=1-.225*np.clip((z-111)/10,0,1)*np.clip((158-z)/22,0,1)
p[:,2]+=3.4*np.exp(-((np.abs(x)-11)/4)**2-((y-1479)/12)**2-((z-110)/6)**2)
wall=add('ZA152_0',p,f);clean(wall)
oral=cut(wall,'Buccal21',(0,0,1),128)
# Fit posterior margin of the palate to the palatine bones and free the airway.
p,f=read('HeadVisceral','HD13_0')
t=np.clip((p[:,2]-109)/40,0,1)
p[:,2]=114+24*t
p[:,1]=1481+.55*(p[:,1]-1484)+3*t+(1.5-p[:,0]*.081)*t**3-3*(1-t)**2
p[:,0]*=.735
add('HD13_0',p,f)
p,f=read('Visceral','ZA151_0')
p[:,2]+=6
p[:,1]-=6.9
add('ZA151_0',p,f)
# Oriented closed sections, with lateral, inferior and anterior coordinates.
def tube(key,path):
 pts=[];faces=[]
 for j,(x,y,z,rx,ry) in enumerate(path):
  tangent=np.subtract(path[min(j+1,len(path)-1)][:3],path[max(0,j-1)][:3])
  tangent=tangent/np.linalg.norm(tangent)
  b=np.cross(tangent,[1.,0,0]);b/=np.linalg.norm(b)
  a=np.cross(b,tangent)
  for k in range(32):
   u=2*np.pi*k/32
   pts.append([x,y,z]+rx*np.cos(u)*a+ry*np.sin(u)*b)
   if j:
    m=j*32+k;n=j*32+(k+1)%32
    faces.extend([(m-32,n-32,n),(m-32,n,m)])
 end=len(pts)-32
 for k in range(1,31):faces.extend([(0,k+1,k),(end,end+k,end+k+1)])
 clean(add(key,np.array(pts),np.array(faces)))
def base(z):return 717+.32*(z-100)+.007*(z-100)**2
for sd,s in [('D',-1),('I',1)]:
 for key,lo,hi,w,r,h in [('Major',69,133,15,5.6,9),('Minor',78,122,6.8,1.5,6)]:
  path=[]
  for t in np.linspace(0,1,51):
   z=lo+t*(hi-lo);u=max(.025,np.sin(t*np.pi)**.62)
   path.append((-2+s*(2+w*u),base(z)+(0 if key=='Major' else 3),z,r*u,h*u))
  tube(key+sd,path)
 tube('Crus'+sd,[(-2+s*21,744,88,1,1),(-2+s*18,749,101,3,3),(-2+s*10,750,117,3.2,3),(-2+s*2.3,747,125,2.4,2.6)])
 tube('Bulb'+sd,[(-2+s*13,735,83,1,1),(-2+s*13,734,91,4,6),(-2+s*11,734,101,3,5),(-2+s*6,737,114,1,2)])
tube('BodyCl',[(-2,747,125,4,3),(-2,743,127,4,3),(-2,737,124,3.3,2.8),(-2,732,120,2.5,2)])
tube('GlansCl',[(-2,732,120,2.5,2),(-2,730,118,3,2.6),(-2,728,116,.8,.8)])
# Vestibular folds and two distinct open rims. Do not extend the measured urethra.
for key,x,y,z,w,d in [('Introitus',-2.9,740.2,93.3,7,4.3),('Meatus',-2,740,107,2.7,2.6)]:
 pts=[];faces=[]
 for j in range(48):
  a=j*np.pi/24
  for k in range(12):
   t=k*np.pi/6
   pts.append((x+(w+.7*np.cos(t))*np.cos(a),y+.7*np.sin(t),z+(d+.7*np.cos(t))*np.sin(a)))
   v=j*12+k;b=j*12+(k+1)%12
   faces.extend([(v,b,(v+12)%576),(b,(b+12)%576,(v+12)%576)])
 clean(add(key,np.array(pts),np.array(faces)))
# Vestibular surface with distinct openings. The drawing plane is inferior.
from scipy.spatial import Delaunay
outline=[(-2+9.3*np.cos(t),99+18*np.sin(t)) for t in np.arange(80)*np.pi/40]
holes=[(-2.9,93.3,7,4.3),(-2,107,2.7,2.6)]
for x,z,a,b in holes:outline.extend((x+a*np.cos(t),z+b*np.sin(t)) for t in np.arange(48)*np.pi/24)
xz=np.array(outline)
faces=Delaunay(xz).simplices
u,v=xz[faces].mean(1).T
faces=faces[~np.logical_or.reduce([((u-x)/a)**2+((v-z)/b)**2<.995 for x,z,a,b in holes])]
pts=[[x,(732+.18*(z-99) if i<80 else 740.2 if i<128 else 740),z] for i,(x,z) in enumerate(xz)]
add('Vestibule',np.array(pts),faces)
save('Regions21')
reset()
# Separate pelvic registration for the ileal loop above the female fundus.
p,f=read('dig','FMA7208')
x,y,z=p.T.copy()
p[:,1]+=19*np.exp(-((x+2)/36)**2-((y-826)/36)**2-((z-131)/29)**2)
loop=add('FMA7208',p,f)
clean(loop)
bpy.context.view_layer.objects.active=loop
bpy.ops.object.select_all(action='DESELECT')
loop.select_set(True)
bpy.ops.mesh.separate(type='LOOSE')
chunks=sorted(bpy.context.selected_objects,key=lambda o:-len(o.data.vertices))
print('Ileal components',len(chunks))
for o in chunks:clean(o)
while len(chunks)>1:
 merged=[]
 for i in range(0,len(chunks),2):
  a=chunks[i]
  if i+1<len(chunks):
   b=chunks[i+1]
   bpy.context.view_layer.objects.active=a
   mod=a.modifiers.new('Union','BOOLEAN');mod.operation='UNION';mod.solver='EXACT';mod.object=b
   bpy.ops.object.modifier_apply(modifier=mod.name)
   bpy.data.objects.remove(b,do_unlink=True)
  merged.append(a)
 chunks=merged
chunks[0].name='FMA7208'
save('IleumF')
