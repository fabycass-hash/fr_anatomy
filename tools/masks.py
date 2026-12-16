"""Align study labels to the overview, remove tiny components, encode runs (uint16 count, uint8 label)."""
import numpy as np, scipy.ndimage as nd,sys
from pathlib import Path
a=np.load(sys.argv[1])
v=np.load(sys.argv[2],mmap_mode='r')
assert a.shape==(625,173,163)
# Exclude potential findings (kidney cysts), islands and truncation at scan limits.
a[np.isin(a,[23,24])]=0
for i,sl in enumerate(nd.find_objects(a),1):
 if sl is None:continue
 b=a[sl];cc,n=nd.label(b==i)
 counts=np.bincount(cc.ravel());counts[0]=0
 b[(cc!=0)&(counts[cc]<max(10,counts.max()*.03))]=0
m=nd.zoom(a,(469/625,276/173,260/163),order=0)
m[:139]=0
m[468]=0
Y,X=np.indices((552,520))//2
for z in range(3,139):
 frame=v[z]
 bone=nd.binary_fill_holes(nd.binary_closing(frame>1250,iterations=2))
 bone&=(Y> (60 if z<45 else 108))&(Y<185)&(X>15)&(X<245)
 cc,num=nd.label(bone)
 mask=np.zeros_like(frame,dtype=np.uint8)
 for j,b in enumerate(nd.find_objects(cc),1):
  region=cc[b]==j
  if region.sum()<28:continue
  y,x=nd.center_of_mass(region);x=(x+b[1].start)/2;y=(y+b[0].start)/2
  if 94<x<165:continue
  left=x>130
  if z<45:code=118
  elif region.sum()>300 and y<151:code=120
  elif region.sum()<310 and y>143 and z<132:code=122
  else:code=124
  mask[b][region]=code+left
 m[z]=mask[1::2,1::2]
# The scan ends outside the body. Do not propagate the nearest label into empty space.
m[np.fromfile('docs/visible.bin',dtype='u1').reshape(m.shape)<6]=0
flat=m.ravel()
starts=np.r_[0,np.flatnonzero(np.diff(flat))+1]
lengths=np.diff(np.r_[starts,flat.size])
from struct import pack
with Path('docs/labels.bin').open('wb') as f:
 for size,label in zip(lengths,flat[starts]):
  while size>65535:
   f.write(pack('<HB',65535,label));size-=65535
  f.write(pack('<HB',size,label))
print('classes',len(np.unique(m))-1,'empty slices',np.where(~m.any(axis=(1,2)))[0])
np.save('/tmp/mask6.npy',m)
