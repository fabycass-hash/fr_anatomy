exec(open('tools/fit18.py').read().split('def outside')[0])
for r in rows:
 if r['file']!='Regions21.glb':continue
 k=r['key'];p,f=read('Regions21',k)
 b=tree('Regions21',k)
 pairs=[(i,j) for i,j in b.overlap(b) if i<j and not set(f[i]).intersection(f[j])]
 assert not pairs,(k,len(pairs))
 print(k,len(pairs),p[f[pairs[0][0]]].mean(0).round() if pairs else '')
import csv
table=list(csv.reader(open('contacts20.tsv'),delimiter='\t'))[1:]
pairs={frozenset([r[1],r[5]]) for r in table}
for a,b in [('BodyCl','CrusI'),('BodyCl','CrusD'),('GlansCl','BodyCl'),('Introitus','FR124'),('Meatus','FMA19667'),('Vestibule','Meatus'),('Vestibule','Introitus'),('HD13_0','ZA151_0'),('ZA152_0','ZA153_0'),('ZA152_0','ZA156_0')]:
 assert frozenset([a,b]) in pairs,(a,b)
for row in table:
 if {row[1],row[5]} & {'HD13_0','ZA152_0'}:
  assert not {row[4],row[8]} & {'car','ner'},row
 if 'FMA7208' in [row[1],row[5]]:
  assert not {row[1],row[5]} & {'FR'+str(i) for i in range(114,124)}
for k in ['FMA53655','FMA53656']:
 t=tree('esq',k)
 gap=min(t.find_nearest(v)[3] for v in read('Regions21','HD13_0')[0])
 print(k,'palate vertex-to-surface minimum',gap)
 assert gap<1
print('OK')
