"""Blender -b -P tools/study23.py -- <mesh_review directory>. XYZ millimetres."""
exec(open('tools/fit18.py').read().split('def outside')[0])
from math import pi,sin,cos
def rings(name,rows):
 n=len(rows[0])
 faces=[]
 for a in range(0,n*(len(rows)-1),n):
  for j in range(n):
   x=a+j;y=a+(j+1)%n
   faces.extend([[x,y,y+n],[x,y+n,x+n]])
 end=n*(len(rows)-1)
 for j in range(1,n-1):faces.extend([[0,j+1,j],[end,end+j,end+j+1]])
 obj=add(name,np.vstack(rows),np.array(faces))
 bm=bmesh.new();bm.from_mesh(obj.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(obj.data);bm.free()
def oval(name,x,y,z,a,b,c):
 rings(name,[[(x+a*cos(t)*cos(v),y+b*sin(t)*cos(v),z+c*sin(v)) for t in angles] for v in np.linspace(-1.56,1.56,21)])
def path(name,points,r):
 from mathutils.geometry import interpolate_bezier
 vec=[Vector((x,y,0)) for x,y in points]
 line=interpolate_bezier(*vec,36)
 rows=[]
 for i,p in enumerate(line):
  d=(line[min(i+1,35)]-line[max(0,i-1)]).normalized()
  rows.append([(p.x-r*d.y*cos(t),p.y+r*d.x*cos(t),r*sin(t)) for t in angles])
 rings(name,rows)
angles=np.arange(32)*2*pi/32
reset()
p,f=read('pns','FR0')
# Local envelope of the existing white matter, sampled at axial levels.
outline=[(0,.11),(.19,.14),(.42,.55),(.49,.57),(.39,.24),(.31,.04),(.48,-.27),(.44,-.43),(.29,-.48),(.18,-.35),(.14,-.12),(0,-.1)]
outline+= [(-x,y) for x,y in reversed(outline[1:-1])]
rows=[]
for y in np.arange(1019,1478,2):
 q=p[abs(p[:,1]-y)<4]
 if not len(q):continue
 x,_,z=(q.max(0)+q.min(0))/2
 a,_,b=(q.max(0)-q.min(0))/2
 rows.append([(x+a*u,y,z-b*v) for u,v in outline])
rings('CordGray23',rows)
save('Gray23')
reset()
# Enlarged transverse teaching relief, posterior at top.
# Median anterior fissure is deeper than the posterior median sulcus.
white=[]
for t in np.arange(160)*pi/80:
 x=32*cos(t)
 y=25*sin(t)
 y+= (8 if y<0 else -2)*np.exp(-(x/2)**2)
 white.append((x,y))
# Tessellate the two non-convex cut surfaces.
def plate(name,outline,z,depth):
 from mathutils.geometry import tessellate_polygon
 n=len(outline)
 vertices=[Vector((x,y,z)) for x,y in outline]
 faces=[]
 for tri in tessellate_polygon([vertices]):
  a,b,c=tri
  faces.extend([[a,b,c],[a+n,c+n,b+n]])
 for i in range(n):
  j=(i+1)%n
  faces.extend([[i,j,j+n],[i,j+n,i+n]])
 add(name,np.array([(x,y,z+d) for d in [0,-depth] for x,y in outline]),np.array(faces))
plate('White23',white,0,10)
for j,s in enumerate([-1,1]):
 def tube(k,pts,r):path(k+str(j),[(s*x,y) for x,y in pts],r)
 def horn(k,pts):plate(k+str(j),[(s*x,y) for x,y in pts],2,2.1)
 horn('DorsalHorn',[(3,0),(5,5),(10,11),(12,16),(15,17),(18,19),(17,15),(16,12),(12,9),(10,4),(10,0)])
 horn('VentralHorn',[(3,0),(10,0),(12,-4),(16,-6),(18,-9),(17,-13),(14,-14),(10,-13),(8,-15),(5,-14),(4,-9),(5,-5)])
 tube('Sensory',[(24,14),(36,16),(42,6),(48,1)],1.65)
 oval('Ganglion'+str(j),s*40,9,0,5,3,2)
 tube('Motor',[(24,-14),(34,-17),(42,-3),(48,1)],1.65)
 tube('Spinal',[(48,1),(50,1),(53,1),(56,1)],2.2)
 tube('DorsalRamus',[(56,1),(60,3),(60,10),(64,15)],1.55)
 tube('VentralRamus',[(56,1),(61,-1),(65,-3),(70,-7)],2)
oval('GrayBridge',0,0,1.5,7,2.5,1.1)
oval('Canal23',0,0,2.6,1,1,0.6)
save('Section23')
reset()
for j in range(7):
 x=(j-3)*10
 oval('Pigment'+str(j),x,24,0,5,4,5)
 cone=j%3==1
 k=('Cone' if cone else 'Rod')+str(j)
 rings(k,[[(x+r*cos(t),y,r*sin(t)) for t in angles] for y,r in [(-16,3),(-12,1),(-7,1),(-5,3),(0,3),(3,1),(6,2.8),(9,2.8),(10,2.6),(21,.65 if cone else 2.4)]])
 oval('Bipolar'+str(j),x,-24,0,2.5,8,2)
 oval('RetGanglion'+str(j),x,-37,0,4,5,3)
save('Retina23')
# Standard organization of brachial plexus, schematic. Offset crossings in depth.
reset()
def strand(name,a,b):
 x,y=a;u,v=b
 path(name,[(x,y),(x+(u-x)*.44,y),(x+(u-x)*.56,v),(u,v)],1.25)
 if name in ['PostDiv23_0','End23_2']:
  for vert in bpy.data.objects[name].data.vertices:vert.co.y+=.005*sin(pi*(vert.co.x*1000-x)/(u-x))
for j,y in enumerate([40,20,0,-20,-40]):
 strand('Root23_'+str(j),(-88,y),(-63,[30,30,0,-30,-30][j]))
for j,y in enumerate([30,0,-30]):
 strand('Trunk23_'+str(j),(-63,y),(-40,y))
 strand('AntDiv23_'+str(j),(-40,y),(-6,25 if j<2 else -25))
 strand('PostDiv23_'+str(j),(-40,y),(-6,0))
for j,y in enumerate([25,0,-25]):strand('Cord23_'+str(j),(-6,y),(20,y))
for j,(a,b) in enumerate([(25,40),(25,20),(-25,20),(-25,-40),(0,0),(0,-20)]):
 strand('End23_'+str(j),(20,a),(55 if j in [1,2] else 86,b))
strand('Median23',(55,20),(86,20))
save('PlexusMap23')
# Teaching diagram only. Uniform spacing does not encode vertebral heights.
reset()
for j in range(31):
 y=150-10*j
 w=7+3*np.exp(-((j-6)/3)**2)+2*np.exp(-((j-23)/3)**2)
 if j>26:w*=1-.16*(j-26)
 rings('Level23_'+str(j),[[(w*r*cos(t),y+dy,w*.78*r*sin(t)) for t in angles] for dy,r in [(-4.9,.9),(-4,1),(4,1),(4.9,.9)]])
 for s in [-1,1]:
  path('Exit23_'+str(j)+('L' if s<0 else 'R'),[(s*w*.8,y),(s*14,y),(s*17,y-2),(s*22,y-3)],1)
save('Levels23')
