# pousM.py : la poussière de l'original dans le plan du sol : centre, couleur, opacité selon le rayon, dessin des traînées
import sys,json; sys.path.insert(0,'/tmp'); from lamesE import *
a0,b0,c0=-4.8188,-.0918,.0043
def P(f,x,z): return pr(f,np.stack([x,a0+b0*z+c0*x,z],-1).reshape(-1,3)).reshape(x.shape+(2,)).astype(np.float32)
def lit(p,e=1): im=cv2.imread(p); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(im.astype(np.float32),(0,0),.7)
O={f:lit('/tmp/rh/%04d.png'%f) for f in range(314,324)}; B={f:lit('/tmp/np/%04d.jpg'%f) for f in range(314,324)}
def libre(f,q): # points au sol, visibles : sous le bas du rideau et des poteaux, dans l'image
    m=(q[...,1]<1276)&(q[...,0]>2)&(q[...,0]<717)
    g=pr(f,np.array([[-3.7,-4.95,.35],[-2.95,-4.95,.35],[2.9,-4.95,.35],[3.7,-4.95,.35],[-2.9,-4.72,0.],[2.9,-4.72,0.]])); y=np.where((q[...,0]>g[0,0])&(q[...,0]<g[1,0]),g[0,1]+6,np.where((q[...,0]>g[2,0])&(q[...,0]<g[3,0]),g[2,1]+6,np.where((q[...,0]>=g[1,0])&(q[...,0]<=g[2,0]),g[4,1]+16,0)))
    return m&(q[...,1]>y)
def ech(I,q): return np.stack([cv2.remap(I[:,:,c],q[...,0],q[...,1],cv2.INTER_LINEAR) for c in (2,1,0)],-1)
if __name__=='__main__':
    th=np.radians(np.arange(0,360,1.5)); best=[]
    for f in (315,316):
        for x0 in np.arange(-.8,.41,.2):
            for z0 in np.arange(-1.6,1.7,.2):
                r=np.arange(1.2,5.,.15); T,R=np.meshgrid(th,r); q=P(f,x0+R*np.cos(T),z0+R*np.sin(T)); m=libre(f,q); d=(ech(O[f],q)-ech(B[f],q))[...,1]; d=np.where(m,d,np.nan); ok=m.sum(0)>8
                d=d[:,ok]; d=d-np.nanmean(d,1,keepdims=True); k=np.nanmean(d,0); best.append((np.nanvar(k)/np.nanvar(d),f,round(x0,2),round(z0,2)))
    for f in (315,316): print(sorted([b for b in best if b[1]==f])[-4:])
