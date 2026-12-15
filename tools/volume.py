"""Input VHM_FullBody_CT_0000.dcm ... 1872, step 4. dicom files from COMODO."""
from pathlib import Path
import sys, numpy as np,pydicom
with Path('docs/visible.bin').open('wb') as out:
 for i in range(0,1873,4):
  a=pydicom.dcmread(Path(sys.argv[1])/('VHM_FullBody_CT_%04d.dcm'%i)).pixel_array
  assert a.shape==(552,520)
  a=a.reshape(276,2,260,2).mean(axis=(1,3))
  out.write(np.clip(np.round(a/10),0,255).astype('uint8').tobytes())
