import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(3,3)
m=np.array([2.94,-5.934,2.801,-.112,-.405,-.157]); quoi=sys.argv[1]; K=dict(k=(.3,8,8),ec=(6,2.5))
if quoi=='a': a,T=suit(525,m,range(525,538),**K)
if quoi=='b': a,T=suit(525,m,range(525,509,-1),**K)
if quoi=='c':
    T={s:lire(525,m,s)[0] for s in (6,2.5)}
    m1=least_squares(lambda v:(np.array(pts(np.r_[v,m[3:]],phD.C)).T-np.array([[453,938],[652,968],[619,1172],[430,1126]],float)).ravel(),[2.6,-6,0]).x; m1=np.r_[m1,m[3:]]; print('501',np.round(m1,3))
    a,_=suit(525,m1,[501,500,499,498,497,496],T,**K)
if quoi=='d':
    T={s:lire(525,m,s)[0] for s in (6,2.5)}; a={}
    g=np.array([2.95,-5.9,1.5,-.11,-.40,-.158])
    P={509:lambda P:(~((P[:,0]<-.85)&(P[:,1]>-.1))).astype(float),508:lambda P:((P[:,0]<.35)&~((P[:,0]<-.6)&(P[:,1]>.4))).astype(float),502:lambda P:((P[:,1]<-.75)|(P[:,0]>.75)).astype(float),503:lambda P:(P[:,1]<-.95-.25*P[:,0]).astype(float)}
    for n in (509,508):
        b,_=suit(525,g,[n],T,k=(.3,40,40),ec=(6,2.5),poids=P[n]); a[n]=b[n]; g=b[n].copy(); g[2]-=.1
    g=np.array([2.6,-5.95,.5,-.11,-.41,-.158])
    for n in (502,503):
        b,_=suit(525,g,[n],T,k=(.3,40,40),ec=(6,2.5),poids=P[n]); a[n]=b[n]; g=b[n].copy(); g[2]+=.3
json.dump({n:v.tolist() for n,v in a.items()},open(f'icI_{quoi}.json','w'))
