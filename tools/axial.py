"""Produce blocks of eight axial slices, full spatial resolution, display intensities."""
from pathlib import Path
import numpy as np, gzip,sys
out=Path('docs/axial')
out.mkdir(exist_ok=True)
v=np.load(sys.argv[1],mmap_mode='r')
assert v.shape==(469,552,520)
lut=np.interp(np.arange(4096),[0,900,1200,2600,4095],[0,60,180,245,255]).round().astype('u1')
for i in range(0,len(v),8):
 (out/f'{i//8}.bin').write_bytes(gzip.compress(lut[v[i:i+8]].tobytes(),compresslevel=4,mtime=0))
