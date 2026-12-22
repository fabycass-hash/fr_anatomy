"""Build local teaching surfaces from the deposited alpha-carbon coordinates."""
import base64,json,sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

def model(path,chains):
    atoms=[]
    for line in Path(path).read_text().splitlines():
        if line.startswith('ATOM  ') and line[12:16].strip()=='CA' and line[21] in chains and line[16] in ' A':
            atoms.append([line[21],line[17:20].title(),line[22:27].strip(),*[float(line[k:k+8]) for k in (30,38,46)]])
    coords=np.array([a[3:] for a in atoms])
    coords-=coords.mean(axis=0)
    basis=np.linalg.svd(coords,full_matrices=False)[2].T
    if np.linalg.det(basis)<0:basis[:,2]*=-1
    coords=coords@basis
    center=(coords.max(axis=0)+coords.min(axis=0))/2
    coords-=center
    spacing=1.15
    low=coords.min(axis=0)-9
    q=(coords-low)/spacing
    data=np.zeros(np.ceil(q.max(axis=0)+10).astype(int),dtype='f')
    for offset in np.ndindex(2,2,2):
        idx=np.floor(q).astype(int)+offset
        np.add.at(data,tuple(idx.T),np.prod(1-np.abs(q-idx),axis=1))
    verts,faces,_,_=marching_cubes(nd.gaussian_filter(data,1.85/spacing),level=.009,gradient_direction='ascent')
    verts=verts*spacing+low
    nearest=cKDTree(coords).query(verts)[1]
    scale=1.05/np.abs(verts).max()
    for atom,v in zip(atoms,coords):atom[3:]=(v*scale).round(5).tolist()
    encode=lambda a:base64.b64encode(a.tobytes()).decode()
    print(path,len(atoms),len(verts),scale,flush=True)
    assert len(verts)<65536
    return dict(atoms=atoms,scale=scale,verts=encode(np.round(verts*scale*30000).astype('<i2')),faces=encode(faces.astype('<u2')),nearest=encode(nearest.astype('<u2')))
result={'actin':model(sys.argv[1],'A'),'myosin':model(sys.argv[2],'ABC')}
Path('docs/proteins.js').write_text('const proteins='+json.dumps(result,separators=(',',':'))+'\n')
