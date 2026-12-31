import json,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
F='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'; V=json.load(open(F)); json.dump(V,open('/tmp/mouv-avantHK.json','w'))
H2={int(k):np.array(v[:6]) for k,v in json.load(open('/tmp/ajH2.json')).items()}; S=json.load(open('/tmp/ajHd.json')); K0={int(k):np.array(v[:6]) for k,v in json.load(open('/tmp/ajK0.json')).items()}; k1=json.load(open('/tmp/ajK1.json')); k1=k1.get('K1',k1); K1={int(k):np.array(v[:6]) for k,v in k1.items()}
ar=lambda m:[[round(float(x),4) for x in r] for r in m]
# H, milieu
o=np.array([v[:6] for v in V['telH']['v']]); a=453
for f in range(471,496): o[f-a]=H2[f]
o[478-a,3:]=(o[477-a,3:]+o[479-a,3:])/2; R=o[474-a:,3:].copy(); o[474-a:,3:]=gf(R,1.0,axis=0,mode='nearest'); o[474-a,3:]=R[0]; o[481-a:,:3]=gf(o[481-a:,:3],1,axis=0,mode='nearest'); V['telH']['v']=ar(o)
# H, côtés
def cote(n,av):
    T={int(k):np.array(v[:6]) for k,v in S[n].items()}; m=np.array([T[f] for f in range(476,496)]); r=m[:,3:].copy(); m[:,3:]=gf(r,1.6,axis=0,mode='nearest'); m[:6,5]=r[:6,2]; m[6:,:3]=gf(m[6:,:3],1.2,axis=0,mode='nearest'); return ar(np.vstack([av,m]))
V['telH0']={'a':474,'v':cote('telH0',np.array([[-1.98,-1.72,-4.95,-.115,.39,.068],[-2.72,-1.762,-6.06,-.115,.39,.089]]))}
V['telH1']={'a':474,'v':cote('telH1',np.array([[1.784,-1.38,-5.0,-.092,-.385,-.048],[2.565,-1.437,-6.11,-.092,-.385,-.075]]))}
# K
def kk(T,deb,f1,f0,X,ry,rz,rx,brut): # entrée : ralentit au cube depuis le centre
    n0=min(T); m=[]
    for f in range(deb,651):
        u=1-min(1,max(0,(f-f0)/(f1-f0))); e=1-u**3; q=T.get(f,T[n0] if f<n0 else T[max(T)]).copy()
        if f<n0 or f<brut: q[0]=X*e; q[5]=rz*e; q[3]=rx; q[4]=ry
        elif f>=608: q[0]=X; q[3:]=(rx,ry,rz)
        m.append(q)
    m=np.array(m); i=608-deb; t=np.arange(i,len(m)); fin=max(T)-deb
    for j in (1,2): m[fin+1:,j]=m[fin,j]+(m[fin,j]-m[fin-3,j])/3*np.arange(1,len(m)-fin); m[i:,j]=gf(m[i:,j],2,mode='nearest')
    d=600-deb; m[:d,1]=m[d,1]; m[:d,2]=m[d,2]; m[d:i,3:]=gf(m[d-4:i+4,3:],1.2,axis=0,mode='nearest')[4:-4]; return ar(m)
V['telK0']={'a':593,'v':kk(K0,593,607.6,592.06,-3.992,.397,.147,-.048,598)}
V['telK1']={'a':595,'v':kk(K1,595,609.7,594.5,4.04,-.357,-.156,-.07,600)}
json.dump(V,open(F,'w'),separators=(',',':'))
for n in ('telH','telH0','telH1','telK0','telK1'): print(n,V[n]['a'],len(V[n]['v']),[V[n]['v'][i] for i in (0,2,5,8,-1)])
