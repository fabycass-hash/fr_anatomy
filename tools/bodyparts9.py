"""Extract cardiac and jejunal surfaces from the attributed BodyParts3D 4.0 archive."""
import sys,json,pathlib,struct,base64,hashlib
folder=pathlib.Path(sys.argv[1])
result={}
data=bytearray()
for i,sha in enumerate(['0d33357f8ea6e9a50df28bc2bb6eccb9dd23c89b','cca9f569eea7ec8cda5cd00f7f9ac2b36d278d68'],8):
 raw=(folder/f'bp{i}.bin').read_bytes()
 assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()==sha
 for p in json.loads((folder/'body9.json').read_text())['parts']:
  if p['chunk']!=i:continue
  j=int(p['id'][2:].rstrip('M'))
  if 2426<=j<=2439 or 2631<=j<=2737:key='551'
  elif 2606<=j<=2628:key='248'
  else:continue
  n,m=p['vertexCount'],p['indexCount']
  indices=struct.unpack_from(f'<{m}I',raw,p['indices'])
  assert max(indices)<n<65536
  color='intestine' if key=='248' else 'wall' if j<2440 else 'vein' if 'vein' in p['name'].lower() or j==2655 else 'artery'
  result.setdefault(key,[]).append([p['id'],color,len(data),n,m])
  data+=raw[p['positions']:p['positions']+12*n]+raw[p['normals']:p['normals']+6*n]+struct.pack(f'<{m}H',*indices)
  data+=bytes(-len(data)%4)
print({k:len(v) for k,v in result.items()})
pathlib.Path('docs/bodyparts9.js').write_text('const bpSurfaces='+json.dumps(result)+',bpPacked="'+base64.b64encode(data).decode()+'"\n')
