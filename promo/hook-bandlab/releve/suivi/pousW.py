import sys; sys.path.insert(0,'/tmp'); import pousM; from pousM import *
C=np.array([182.8,107.5,100.4]); x0,z0,b,c=json.load(open('/tmp/pousT.json'))['p']; th=np.radians(np.arange(0,360,3.)); r=np.arange(.2,11.6,.4); print('r    ',' '.join('%4.1f'%v for v in r))
for f in (322,323,324,325,326,327,328,330,332,335):
    o,q=lit('/tmp/rh/%04d.png'%f),lit('/tmp/np/%04d.jpg'%f); u=C-q[:,:,::-1]; d=o[:,:,::-1]-q[:,:,::-1]; A=((d*u).sum(-1)/(u*u).sum(-1)).astype(np.float32)
    T,Rr=np.meshgrid(th,r); X,Z=x0+Rr*np.cos(T),z0+Rr*np.sin(T); p=pr(f,np.stack([X,a0+b*Z+c*X,Z],-1).reshape(-1,3)).reshape(Rr.shape+(2,)).astype(np.float32); m=libre(f,p); a=np.where(m,cv2.remap(A,p[...,0],p[...,1],cv2.INTER_LINEAR),np.nan); print(f,' ',' '.join('  . ' if np.isfinite(k).sum()<9 else '%4.2f'%np.nanmean(k) for k in a))
