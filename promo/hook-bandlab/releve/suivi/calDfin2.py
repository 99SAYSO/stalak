import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(6.94,7.84,50,56,.97)
d={int(k):np.array(v) for k,v in json.load(open('faceD.json')).items()}
S=(10,5,2.5); T={s:lire(264,d[264],s)[0] for s in S}; T0={s:lire(239,d[239],s)[0] for s in S}
base=lambda P:~((P[:,0]>.55)&(P[:,1]<-1.1))
for n in (256,255,254,253,252,251,250):
    lim={256:-1.6,255:-.6,254:.1,253:.9,252:1.4,251:1.9,250:2.35}[n]
    a,_=suit(264,d[n+1] if n!=253 else np.r_[-.17,-1.97,1.3,d[254][3:]],[n],T,k=(.3,60,60),poids=lambda P:(base(P)&(P[:,0]>lim+.25*np.maximum(0,-P[:,1]))).astype(float)); d[n]=a[n]
print('page 21 au repos')
for n,xm in ((247,.8),(246,-.2),(245,-1.0),(244,-1.6)):
    a,_=suit(239,np.r_[-.18,-1.985,.9,d[239][3:]],[n],T0,k=(.3,60,60),poids=lambda P:((P[:,0]<xm+(2.0 if n>245 else 1)*(P[:,1]>1.9))&(P[:,1]>(-3.8 if n>245 else -2))&((P[:,1]>1.95)|(P[:,0]<-2.9)|(abs(P[:,1]+3.2)<.4))).astype(float)); d[n]=a[n]
json.dump({n:list(map(float,d[n])) for n in sorted(d)},open('faceD2.json','w'))
