import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(6.94,7.84,60,66,.985)
quoi=sys.argv[1]; Z={499:-3.55,500:-2.97,501:-2.5,502:-2.1,503:-1.78,504:-1.5,505:-1.27,506:-1.08,507:-.92,508:-.78,509:-.66,510:.9,511:.6,512:.35}
if quoi=='d':
    ang=[-.15,.027,.012]
    def res(v):
        q=np.array(pts(np.r_[v,ang],np.array([[-3.47,3.2,0],[-3.47,-3.3,0],[-2.8,3.92,0],[-2.8,-3.92,0]]))).T
        gx=lambda y:132.1+(y-600)*.006; return [q[0,0]-gx(q[0,1]),q[1,0]-gx(q[1,1]),q[2,1]-(554.5-(q[2,0]-170)*.012),q[3,1]-(1046.4-(q[3,0]-170)*.036)]
    v=least_squares(res,[-.2,-2.4,-1.5]).x; m=np.r_[v,ang]; print('504',np.round(m,3),np.round(res(v),1))
    lim={504:(.35,.25),503:(-.6,.12),502:(-1.35,.12),501:(-2.15,.1),500:(-2.95,.06)}
    w=lambda n:(lambda P:(P[:,0]<lim[n][0]+lim[n][1]*P[:,1]).astype(float))
    out={504:m}; T={s:lire(504,m,s)[0] for s in (6,2.5)}
    for n in (503,502,501,500):
        g=out[n+1].copy(); g[2]+=Z[n]-Z[n+1]; a,_=suit(504,g,[n],T,k=(.5,60,60),ec=(6,2.5),poids=w(n)); out[n]=a[n]
    json.dump({n:v.tolist() for n,v in out.items()},open('fI_d.json','w'))
if quoi=='e':
    A=json.load(open('fI_a.json')); m0=np.array(A['525']); T={s:lire(525,m0,s)[0] for s in (6,2.5)}; out={}
    B=json.load(open('fI_b.json')); g=np.array(B['513']); g[3:]=[-.171,.053,.024]
    W={512:lambda P:(P[:,0]>-1.9+.45*np.maximum(0,-P[:,1]))&~((P[:,0]>.45)&(P[:,1]<-.9)),
       511:lambda P:(P[:,0]>-1.1+.45*np.maximum(0,-P[:,1]))&~((P[:,0]>.45)&(P[:,1]<-.9)),
       510:lambda P:(P[:,0]>-.6+.45*np.maximum(0,2.6-P[:,1]))&~((P[:,0]>.45)&(P[:,1]<-.9)),
       509:lambda P:(P[:,0]>1.2+.35*np.maximum(0,3.9-P[:,1]))&~((P[:,0]>.45)&(P[:,1]<-.9)),
       508:lambda P:(P[:,0]>.7+.36*np.maximum(0,3.9-P[:,1]))&~((P[:,0]>.45)&(P[:,1]<-.9)),
       507:lambda P:(P[:,0]>1.6+.3*np.maximum(0,3.9-P[:,1]))&(P[:,1]>-.4),
       506:lambda P:(P[:,0]>2.3+.22*np.maximum(0,3.9-P[:,1]))&(P[:,1]>1.2)}
    for n in (513,512,511,510,509,508,507,506):
        if n==509: g=np.array([-.13,-2.42,-.66,-.16,.05,.02])
        elif n<513: g=out[n+1].copy(); g[2]+=Z.get(n,0)-Z.get(n+1,0) if n!=512 else .2
        a,_=suit(525,g,[n],T,k=(.5,60,60),ec=(6,2.5),poids=(lambda n:(lambda P:W[n](P).astype(float)))(n) if n in W else lambda P:(~((P[:,0]>.45)&(P[:,1]<-.9))).astype(float)); out[n]=a[n]
    json.dump({n:v.tolist() for n,v in out.items()},open('fI_e.json','w'))
