"""blender -b -P tools/branches18.py -- folder_of_Z_Anatomy_FBX"""
exec(open('tools/joints18.py').read().split("load('Joints.fbx')")[0])
data=[]
for s,file,model in [('ner','NervousSystem','Nerve18'),('car','CardioVascular41','Vessels18')]:
 load(file+'.fbx')
 for line in Path('tools/branches18.txt').read_text().splitlines():
  if line.startswith('@'):
   group,title=line[1:].split('|')
  elif group==s:
   en,n,d=line.split('|')
   key='Branch18_'+str(len(data))
   for suf,side in [('.r','D'),('.l','I')]:move(en+suf,key+side)
   data.append([s,key,title,en,n,d])
 save(model)
Path('docs/branches18.js').write_text('const newBranches='+json.dumps(data,ensure_ascii=False,indent=1)+'\n')
