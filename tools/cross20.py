"""Run after assembly20.mjs. BVH contacts include intended interfaces."""
exec(open('tools/fit18.py').read().split('def outside')[0])
models=json.loads((root/'assembled.json').read_text())
active={i:''.join(s for s,ids in models.items() if i in ids) for i in range(len(rows))}
indices=[i for i,s in active.items() if s]
def mesh(i):
 p=np.fromfile(root/f'{i}.p','f').reshape(-1,3)
 t=np.fromfile(root/f'{i}.i','I').reshape(-1,3)
 return p.min(0),p.max(0),BVHTree.FromPolygons(p,t,all_triangles=True)
lo,hi,trees=zip(*(mesh(i) for i in indices))
lo=np.array(lo);hi=np.array(hi)
def tag(i):return [rows[i][k] for k in ['key','n','side','s']]
with open('contacts20.tsv','w') as out:
 print('Modelo','ID1','Estructura1','Lado1','Sistema1','ID2','Estructura2','Lado2','Sistema2','Pares_triángulos',sep='\t',file=out)
 for j,i in enumerate(indices):
  for k in np.where(((lo[:j]<=hi[j])&(hi[:j]>=lo[j])).all(axis=1))[0]:
   h=indices[k]
   common=''.join(s for s in active[i] if s in active[h])
   if not common:continue
   hits=trees[j].overlap(trees[k])
   if hits:print(common,*tag(i),*tag(h),len(hits),sep='\t',file=out)
print(len(indices),'registered meshes')
