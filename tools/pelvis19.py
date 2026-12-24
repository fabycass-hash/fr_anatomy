"""Run on mesh_review output of b80812c with Blender -b -P tools/pelvis19.py -- /tmp/frmesh."""
exec(open('tools/fit18.py').read().split('def outside')[0])
import struct
# Align distal centre with inferior surface of the glans. Preserve the bladder neck.
p,f=read('Visceral','ZA165_0')
rings=p.reshape(-1,12,3)
c=rings.mean(1)
assert 713<c[0,1]<714
tip=tree('rep','FMA18247').ray_cast((0,650,185),(0,1,0))[0]
delta=np.array(tip)-c[0]
t=np.clip((c[:,1]-c[0,1])/42,0,1)
rings+=(1-t*t*(3-2*t))[:,None,None]*delta
def length(v):return np.linalg.norm(np.diff(v,axis=0),axis=1).sum()
# Intersect proximal axis with the actual vesical surface, then redistribute
# cross sections without collapsing triangles or leaving a stump in the lumen.
neck=tree('uri','FMA15900').ray_cast(c[108],c[109]-c[108])[0]
assert neck and (neck-Vector(c[108])).length<1
end=108+(neck-Vector(c[108])).length/np.linalg.norm(c[109]-c[108])
sample=np.linspace(90,end,len(c)-90)
lo=np.floor(sample).astype(int)
t=(sample-lo)[:,None,None]
rings[90:]=rings[lo]*(1-t)+rings[lo+1]*t
print('Male',length(c),length(rings.mean(1)),tip)
# Replace the original accessor coordinates without re-exporting other organs.
path=Path('docs/models/Visceral.glb')
import subprocess
data=bytearray(subprocess.check_output(['git','show','b80812c:docs/models/Visceral.glb']))
n=struct.unpack_from('<I',data,12)[0]
doc=json.loads(data[20:20+n])
node=next(r for r in doc['nodes'] if r.get('name')=='ZA165_0')
primitive=doc['meshes'][node['mesh']]['primitives'][0]
a=doc['accessors'][primitive['attributes']['POSITION']]
view=doc['bufferViews'][a['bufferView']]
assert a['componentType']==5126 and view.get('byteStride',12)==12
pos=np.ndarray(p.shape,'<f',data,28+n+view.get('byteOffset',0)+a.get('byteOffset',0))
assert len(pos)==len(p)
pos[:]=(p/1000-node['translation'])/node['scale']
a.update(min=pos.min(0).tolist(),max=pos.max(0).tolist())
primitive['attributes'].pop('NORMAL',None)
b=json.dumps(doc,separators=(',',':')).encode()
b+=b' '*(-len(b)%4)
data[20:20+n]=b
struct.pack_into('<II',data,8,len(data),len(b))
path.write_bytes(data)
for file in ['uri','FemaleUrinary']:
 reset()
 for r in rows:
  if r['file']!=file+'.glb':continue
  key=r['key']
  x,faces=read(file,key)
  if key=='FMA19667':
   if file=='uri':x,faces=p,f
   else:
    # Preserve neck, place the exit anterior to the distal vaginal wall.
    assert x[:,1].min()<736
    u=np.clip((774-x[:,1])/38,0,1)
    x[:,1]+=4*u*u*(3-2*u)
    start=Vector((-2.5,774,108))
    v=tree(file,'FMA15900').find_nearest(start)[0]
    x+=np.array(v-start)*np.maximum(0,1-u*4)[:,None]**2
  if file=='FemaleUrinary' and key in ('FMA15571','FMA15572'):
   renal=tree(file,'FMA7204' if key.endswith('1') else 'FMA7205')
   origin=min(x,key=lambda v:renal.find_nearest(v)[3]).copy()
   dest,_,_,d=renal.find_nearest(origin)
   x+=(np.array(dest)-origin)*(1+.15/d)*np.maximum(0,1-np.sum((x-origin)**2,axis=1)/24**2)[:,None]**2
  add(key,x,faces)
 save(file)
