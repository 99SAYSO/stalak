import sys; sys.path.insert(0,'/tmp'); import pousM; from pousM import *
from scipy.optimize import minimize
C=np.array([182.8,107.5,100.4]); th=np.radians(np.arange(0,360,3.)); r=np.arange(.4,10.5,.35); T,Rr=np.meshgrid(th,r)
AL={}
for f in range(314,322): # carte d'opacité en image
    u=C-B[f][:,:,::-1]; o=O[f][:,:,::-1]-B[f][:,:,::-1]; a=(o*u).sum(-1)/(u*u).sum(-1); AL[f]=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.5)
def cout(v,f,det=False):
    x0,z0,b,c=v; q=pr(f,np.stack([x0+Rr*np.cos(T),a0+b*(z0+Rr*np.sin(T))+c*(x0+Rr*np.cos(T)),z0+Rr*np.sin(T)],-1).reshape(-1,3)).reshape(Rr.shape+(2,)).astype(np.float32)
    m=libre(f,q); a=cv2.remap(AL[f],q[...,0],q[...,1],cv2.INTER_LINEAR); a=np.where(m,a,np.nan); n=m.sum(1); k=n>14; e=np.nansum((a[k]-np.nanmedian(a[k],1,keepdims=True))**2)/n[k].sum(); 
    return (e,np.nanmedian(a,1),n) if det else e+.02*(n[k].sum()<1200)
for f in range(314,321):
    b=[]
    for z in (0.,1.5,3.):
        for bb in (-.0918,0.):
            s=minimize(cout,[-.2,z,bb,0.],args=(f,),method='Nelder-Mead',options=dict(maxiter=160,xatol=.01,fatol=1e-6,initial_simplex=np.array([[-.2,z,bb,0.],[.3,z,bb,0.],[-.2,z+.8,bb,0.],[-.2,z,bb+.05,0.],[-.2,z,bb,.04]]))); b.append((s.fun,s.x))
    b.sort(key=lambda t:t[0]); print(f,[ (round(float(e)**.5,4),x.round(3).tolist()) for e,x in b[:3]],'actuel',round(cout([-.18,2.7,-.0918,.0043],f)**.5,4))
