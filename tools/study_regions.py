"""Partial teaching regions on Visible Human. Input is the v10 RLE, never the output."""
import sys
from pathlib import Path
import numpy as np
rows=np.fromfile(sys.argv[1],dtype=[('count','<u2'),('label','u1')])
m=np.repeat(rows['label'],rows['count']).reshape(469,276,260)
v=np.fromfile('docs/visible.bin','u1').reshape(m.shape)
y,x=np.ogrid[:276,:260]
# Interior samples, not complete outlines. Anchor positions checked on axial images.
regions=[
 (160,381,388,[(13,118,18,115),(246,120,242,116)],5,8),
 (162,375,383,[(76,83,75,91),(182,81,183,88)],9,4),
 (164,190,210,[(48,118,46,119),(223,118,222,119)],7,10),
 (166,190,210,[(72,109,70,111),(201,109,201,111)],6,5)]
for code,z0,z1,sides,rx,ry in regions:
 for side,(a,b,c,d) in enumerate(sides):
  for z in range(z0,z1+1):
   t=(z-z0)/(z1-z0)
   region=((x-a-(c-a)*t)/rx)**2+((y-b-(d-b)*t)/ry)**2<1
   keep=region&(m[z]==0)&(v[z]>94)&(v[z]<124)
   if keep.sum()>10:m[z][keep]=code+side
  print(code+side,np.sum(m[z0:z1+1]==code+side))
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
