"""blender -b -P tools/regions20.py -- /tmp/mesh19 (coordinates in mm)."""
exec(open('tools/fit18.py').read().split('def outside')[0])
def clean(obj):
 bm=bmesh.new();bm.from_mesh(obj.data)
 bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=0.000001)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(obj.data);bm.free()
def cut(obj,name,vector,offset,cap=False):
 # Return positive half in atlas coordinates, leave negative half in obj.
 copy=obj.copy();copy.data=obj.data.copy();copy.name=name
 bpy.context.collection.objects.link(copy)
 n=Vector((vector[0],-vector[2],vector[1])).normalized()
 for o in [obj,copy]:
  bm=bmesh.new();bm.from_mesh(o.data)
  bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=1e-7,plane_co=n*(offset/1000),plane_no=n,clear_outer=o==obj,clear_inner=o==copy)
  if cap:bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary])
  bmesh.ops.triangulate(bm,faces=list(bm.faces))
  bm.to_mesh(o.data);bm.free()
 return copy
reset()
colon=add('ZA140_0',*read('dig','FMA14543nsn'))
rect=add('R',*read('dig','FMA14544'))
for o in [colon,rect]:clean(o)
bpy.context.view_layer.objects.active=colon
mod=colon.modifiers.new('Continuidad rectosigmoidea','BOOLEAN')
mod.operation='UNION';mod.object=rect;mod.solver='EXACT'
bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.data.objects.remove(rect,do_unlink=True)
# Cut through the right and left flexures, preserving a single shared edge.
# Restrict each cut by separating at the transverse colon first.
left=cut(colon,'L',(1,0,0),-37)
rightFlex=cut(colon,'T',(0,1,1),827)
colon.name='ZA138_0'
leftFlex=cut(left,'U',(0,1,1),827)
for o in [rightFlex,leftFlex]:o.select_set(True)
bpy.context.view_layer.objects.active=rightFlex
bpy.ops.object.join();rightFlex.name='ZA139_0';clean(rightFlex)
desc=cut(left,'ZA140_0',(0,1,0),913)
# Rectosigmoid junction separates the posterior rectum from the mobile loop.
sig=cut(left,'ZA141_0',(0,0,1),73)
# Preserve the distal anorectal axis, taper the canal inside the sphincters.
left.name='Canal20'
rect=cut(left,'FMA14544',(0,1,0),787)
for v in left.data.vertices:
 x,y,z=v.co.x*1000,v.co.z*1000,-v.co.y*1000
 a=np.clip((787-y)/8,0,1)
 center=np.array([0,38+(y-756)*.45])
 rel=np.array([x,z])-center
 q=center+rel*(1-a+a*min(1,4.9/max(.001,np.linalg.norm(rel))))
 v.co.x=q[0]/1000;v.co.y=-q[1]/1000
# Anatomical teaching shells, not segmented individual fibres.
def sleeve(name,lo,hi,inside,thickness):
 pts=[];faces=[];N=48
 for i in range(24):
  t=i*np.pi/12
  y=(lo+hi)/2+(hi-lo)/2*np.sin(t)
  for j in range(N):
   angle=j*np.pi*2/N
   r=inside+thickness*(1+np.cos(t))/2
   pts.append([r*np.cos(angle),y,38+(y-756)*.45+r*np.sin(angle)])
   a=i*N+j;b=i*N+(j+1)%N
   faces.extend([(a,b,(a+N)%(24*N)),(b,(b+N)%(24*N),(a+N)%(24*N))])
 clean(add(name,np.array(pts),np.array(faces)))
sleeve('Internal20',761,777,5.9,2.2)
sleeve('FMA21930',758,778,8.35,3.65)
# Align the superior tracheal section to the inferior border of the cricoid.
p,f=read("res","FMA7394")
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
u,v=np.vstack([f[:,[0,1]],f[:,[1,2]]]).T
_,labels=connected_components(coo_matrix((np.ones(len(u)),(u,v)),shape=(len(p),)*2),directed=False)
keep=labels==np.bincount(labels).argmax()
tr=add("FMA7394",p[keep],(np.cumsum(keep)-1)[f[keep[f[:,0]]]]);clean(tr)
top=cut(tr,'discard',(0,1,0),1395,True)
bpy.data.objects.remove(top,do_unlink=True)
for v in tr.data.vertices:
 t=max(0,min(1,(v.co.z*1000-1370)/25))
 v.co.y-=.002*t*t*(3-2*t)
 v.co.x+=.0006*t-.0045*np.exp(-((v.co.z*1000-1326)/17)**2)*max(0,min(1,(v.co.z*1000-1309)/10))
def ramp(x):
 t=np.clip(x,0,1)
 return t*t*(3-2*t)
def bowel(p):
 x,y,z=p.T.copy()
 # Adjust the posterior wall over the iliopsoas, preserving shared boundaries.
 lateral=ramp((np.abs(x)-37)/30)
 weight=ramp((y-893)/45)*ramp((1085-y)/52)*lateral
 p[:,2]+=weight*(21-.35*(z-102))
 p[:,2]+=ramp((x-18)/30)*ramp((y-870)/37)*ramp((969-y)/35)*ramp((145-z)/26)*12
 p[:,0]+=weight*np.sign(x)*4
 p[:,0]+=ramp((-x-42)/32)*ramp((1060-y)/70)*(-79-p[:,0])*.51
 p[:,0]+=ramp((x-44)/18)*ramp((1095-y)/70)*ramp((y-925)/42)*(84-p[:,0])*.44
 p[:,0]-=ramp((y-830)/30)*ramp((966-y)/60)*ramp((x+12)/82)*36
 p[:,2]+=ramp((y-820)/45)*ramp((930-y)/45)*ramp((95-z)/56)*9
 p[:,2]-=ramp((z-148)/30)*ramp((y-1020)/30)*5
 return p
for o in list(bpy.context.scene.objects):
 if o.name=='FMA7394':continue
 p=np.array([[v.co.x,v.co.z,-v.co.y] for v in o.data.vertices])*1000
 for v,(x,y,z) in zip(o.data.vertices,bowel(p)):v.co=(x/1000,-z/1000,y/1000)
for key in ['FMA76891','FMA76892','FMA76893']:
 p,f=read('dig',key)
 obj=add(key,bowel(p),f)
 if key=="FMA76892":
  bm=bmesh.new();bm.from_mesh(obj.data)
  for _ in range(12):
   bm.faces.ensure_lookup_table()
   b=BVHTree.FromBMesh(bm)
   vs={v for i,j in b.overlap(b) if i<j and not set(bm.faces[i].verts).intersection(bm.faces[j].verts) for a in (i,j) for v in bm.faces[a].verts}
   if not vs:break
   bmesh.ops.smooth_vert(bm,verts=list(vs),factor=.35,use_axis_x=True,use_axis_y=True,use_axis_z=True)
  bm.to_mesh(obj.data);bm.free()
# Restore retrocricoid space and the pharyngoesophageal transition.
p,f=read('dig','FMA7131')
p[:,2]-=1.4*np.exp(-((p[:,1]-1326)/20)**2)+ramp((p[:,1]-1355)/35)*(.53*(p[:,2]-89)-4.8)
es=add('FMA7131',p,f);clean(es)
discard=cut(es,'upper',(0,1,0),1395,True)
bpy.data.objects.remove(discard,do_unlink=True)
p,f=read('Visceral','ZA153_0')
p[:,2]-=ramp((1437-p[:,1])/24)*(.79*(p[:,2]-95)-2.4)
p[:,2]+=3*np.exp(-((p[:,1]-1421)/8)**2)
add('ZA153_0',p,f)
p,f=read('Cricoid','CRICOID')
p[:,2]+=6
p[:,0]*=1-.17*ramp((p[:,1]-1400)/7)
ring=add('CRICOID',p,f)
# Repair the nonmanifold anterior arch without filling the airway.
bpy.context.view_layer.objects.active=ring
ring.data.remesh_voxel_size=.00038
bpy.ops.object.voxel_remesh()
decimate=ring.modifiers.new('Simplify','DECIMATE')
decimate.ratio=.2
bpy.ops.object.modifier_apply(modifier=decimate.name)
clean(ring)
for k in ['ZA21_0','ZA21_1']:
 p,f=read('Cardio',k)
 y=p[:,1]
 p[:,2]+=np.interp(y,[1355,1364,1370,1377,1384,1390,1398],[0,2,6,10,13,15,15])
 p[:,2]-=6*ramp((np.abs(p[:,0])-5)/6)
 add(k,p,f)

for key in ['ThyD','ThyI','ThyBridge','ThyVariant','ZA161_0','ZA161_1','ZA162_0','ZA162_1']:
 p,f=read('Thyroid18' if key.startswith('Thy') else 'Visceral',key)
 p[:,1]-=17
 p[:,2]+=4+3*ramp((13-np.abs(p[:,0]))/6)
 # Accommodate the anterior cervical envelope while keeping the isthmus
 # in front of the upper trachea. Share the transform across boundary vertices.
 x,y,z=p.T.copy()
 roof=117.4+(y-1377)*.45-.42*np.maximum(0,np.abs(x)-6)
 p[:,2]=z-.83*np.maximum(0,z-roof)
 mid=ramp((12-np.abs(x))/6)
 p[:,2]=mid*(.24*z+.76*roof)+(1-mid)*p[:,2]
 p[:,0]+=np.clip(p[:,0]/3,-4,4)
 add(key,p,f)
for o in bpy.context.scene.objects:print('REGION',o.name,len(o.data.vertices))
save('Regions20')
