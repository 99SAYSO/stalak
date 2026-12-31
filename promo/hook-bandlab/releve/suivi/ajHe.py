import sys; sys.path.insert(0,'/tmp'); from ajHc import *
from contour import contour
W,H=4.866,9.892; R=json.load(open('/tmp/ajHd.json')); n='telH0'; best=None
for y in (-1.5,-1.6,-1.7,-1.8):
  for z in (-7.0,-7.4,-7.8):
    m=np.array([-3.42,y,z,-.12,.385,.105]); m,r,k=ajuste(g(476),m,(W-.03,H-.03,.53),mode='trait',ports=(8,5,4,3,2.5),seuil=10,masque=lambda S:occ(476,S,H2[476]),rappel=m.copy(),poids=(.3,.3,.15,40,40,40)); c=px(m,[[-W/2+.8,-H/2]])[0]; print(y,z,np.round(m,3).tolist(),round(float(r),3),k,'bas',np.round(c,1))
    if c[1]>985 and (best is None or k-20*r>best[0]): best=(k-20*r,m)
m=best[1]; print('choisi',np.round(m,3))
for it in range(3): m,r,k=ajuste(g(476),m,(W-.03,H-.03,.53),mode='trait',ports=(3,2.5),seuil=10,masque=lambda S:occ(476,S,H2[476]),rappel=m.copy(),poids=(.3,.3,.15,40,40,40))
print(np.round(m,3).tolist(),round(float(r),3),k)
f0=476; P,d=modele(f0,m,W,H,lambda S:~occ(f0,S,H2[f0])); T={f0:[*map(float,m),0,len(P)]}
for ns in (range(477,496),range(475,473,-1)):
    q=m
    for f in ns:
        o=une(f,q,P,d,(0,380,330,1230),.75)
        if o is None: print(f,'rien'); continue
        q=o[0]; T[f]=[*map(float,q),float(o[1]),o[2]]
for f in sorted(T): print(f,np.round(T[f][:6],3).tolist(),round(T[f][6],2),T[f][7])
R[n]={str(k):v for k,v in T.items()}; json.dump(R,open('/tmp/ajHd.json','w'))
