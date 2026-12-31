# morceau 19 : poses relevées sur l'original (fit19b.py), écrites dans eclats.json (7e valeur : taille)
import json
p='/home/user/stalak/promo/hook-bandlab/assets/eclats.json'; e=json.load(open(p)); o=e['m'][19]
D={r[0]:r for r in json.load(open('/tmp/fit19D.json'))}; B={r[0]:r for r in json.load(open('/tmp/fit19B.json'))}; C={r[0]:r for r in json.load(open('/tmp/fit19C.json'))}
T={612:.934,616:.915,620:.9,625:.9,630:.91,635:.915}; k=[[586,313.5,808.5,0,0,0,1],[587,282,860,.0,-.3,-.2,1],[588,258,921.5,.08,-.58,-.37,1]]
for f in range(589,595): k.append([f]+[round(float(v),3) for v in D[f][1:6]]+[1.005])
for f in (597,600): k.append([f]+[round(float(v),3) for v in B[f][1:6]]+[.975])
for f in (612,616,620,625,630,635,640,644,648): k.append([f]+[round(float(v),3) for v in C[f][1:6]]+[T.get(f,.93)])
o['k']=k; o['ordre']='ZYX'; json.dump(e,open(p,'w'),separators=(',',':'),ensure_ascii=False)
for r in k: print(r)
