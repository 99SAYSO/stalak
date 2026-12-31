import sys; sys.path.insert(0,'/tmp'); import pousM; from pousM import *
from scipy.optimize import minimize
import importlib
exec(open('/tmp/pousP.py').read().split('def cout')[0].split('from scipy')[1].replace(' .optimize','from scipy.optimize',1) if False else ''); C=np.array([182.8,107.5,100.4]); AL={}
for f in range(314,324):
    u=C-B[f][:,:,::-1]; o=O[f][:,:,::-1]-B[f][:,:,::-1]; AL[f]=cv2.GaussianBlur(((o*u).sum(-1)/(u*u).sum(-1)).astype(np.float32),(0,0),.7)
def grille(f,r,th,x0,z0,b=-.018,c=.003):
    T,Rr=np.meshgrid(th,r); X,Z=x0+Rr*np.cos(T),z0+Rr*np.sin(T); q=pr(f,np.stack([X,a0+b*Z+c*X,Z],-1).reshape(-1,3)).reshape(Rr.shape+(2,)).astype(np.float32); m=libre(f,q); return np.where(m,cv2.remap(AL[f],q[...,0],q[...,1],cv2.INTER_LINEAR),np.nan)
th=np.radians(np.arange(0,360,3.)); r=np.arange(.4,10.5,.35)
def tot(v):
    e=n=0
    for f in range(314,321): a=grille(f,r,th,v[0],v[1],v[2],v[3]); k=np.isfinite(a).sum(1)>14; e+=np.nansum((a[k]-np.nanmedian(a[k],1,keepdims=True))**2); n+=np.isfinite(a[k]).sum()
    return e/n
s=minimize(tot,[-.08,1.5,-.018,.003],method='Nelder-Mead',options=dict(maxiter=70,xatol=.005,fatol=1e-7)); print('commun',s.x.round(4),round(s.fun**.5,4)); x0,z0,b,c=s.x
for f in range(314,321): print(f,'erreur %.3f'%(lambda a:np.nanmean((a[np.isfinite(a).sum(1)>14]-np.nanmedian(a[np.isfinite(a).sum(1)>14],1,keepdims=True))**2)**.5)(grille(f,r,th,*s.x)))
r=np.arange(.2,11.6,.4); print('r    ',' '.join('%4.1f'%v for v in r)); TAB={}
for f in range(314,324): a=grille(f,r,th,*s.x); k=np.isfinite(a).sum(1)>8; v=np.where(k,np.nanmean(a,1),np.nan); TAB[f]=v; print(f,' ',' '.join('  . ' if np.isnan(x) else '%4.2f'%x for x in v))
th=np.radians(np.arange(0,360,1.)); r=np.arange(.8,9.5,.15); S={}
for f in range(314,321):
    a=grille(f,r,th,*s.x); A=np.nanmedian(a,1,keepdims=True); d=np.where((A>.15)&(np.isfinite(a).sum(1,keepdims=True)>60),a/A-1,np.nan); n=np.isfinite(d).sum(0); q=np.where(n>4,np.nanmean(d,0),np.nan); S[f]=q
F=list(S)
for f in F: print(f,' '.join('%5.2f'%(lambda k: np.corrcoef(S[f][k],S[g][k])[0,1] if k.sum()>40 else np.nan)(np.isfinite(S[f])&np.isfinite(S[g])) for g in F),'écart type %.3f'%np.nanstd(S[f]))
np.save('/tmp/pousT.npy',np.array([S[f] for f in F])); json.dump(dict(p=s.x.tolist(),tab={f:[None if np.isnan(x) else round(float(x),3) for x in TAB[f]] for f in TAB}),open('/tmp/pousT.json','w'))
