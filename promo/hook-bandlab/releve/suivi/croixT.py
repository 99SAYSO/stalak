import sys; sys.path.insert(0,'/tmp')
from suisC import *
import json
S={}
for k,a,b in (('A',0,56),('J',549,586)):
    v=[]
    for n in range(a,b): m=mesureC('/tmp/rh/%04d.png',n); v.append(m)
    v=np.array(v,float); print(k,'manquantes',np.where(~np.isfinite(v[:,0]))[0]+a); 
    # images douteuses : saut par rapport à la courbe voisine (dérivée seconde)
    d2=np.zeros(len(v)); d2[1:-1]=np.hypot(v[2:,0]-2*v[1:-1,0]+v[:-2,0],v[2:,1]-2*v[1:-1,1]+v[:-2,1]); print(k,'accélération max',np.round(np.sort(d2[np.isfinite(d2)])[-6:],1),'aux images',np.argsort(-np.nan_to_num(d2))[:6]+a); S[k]={'a':a,'v':[[round(float(q),3) if np.isfinite(q) else None for q in l] for l in v]}
    for i in range(0,len(v),1): print(a+i,*np.round(v[i],2),end=' ; ')
    print()
json.dump(S,open('/tmp/croix.json','w'))
