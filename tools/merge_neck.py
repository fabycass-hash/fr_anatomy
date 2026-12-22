"""Merge segment_neck outputs into the baseline saved by masks.py."""
from pathlib import Path
import sys
import numpy as np
from scipy import ndimage
m=np.load(sys.argv[1])
tissue=np.fromfile('docs/visible.bin',dtype='u1').reshape(m.shape)>=6
for task,offset in [(777,125),(778,136),(779,147)]:
 data=np.load(Path(sys.argv[2])/f'{task}.npy')
 for i in range(1,int(data.max())+1):
  components,num=ndimage.label((data==i)&(m==0)&tissue)
  if not num:continue
  counts=np.bincount(components.ravel())
  for j,b in enumerate(ndimage.find_objects(components),1):
   if counts[j]>=max(12,counts[1:].max()*.03) and b[0].stop-b[0].start>=3:
    m[b][components[b]==j]=offset+i
print(np.unique(m[m>=126],return_counts=True))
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
