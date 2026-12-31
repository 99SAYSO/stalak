# plan D : où commence le reflet du calendrier (canal vert et bleu) dans l'original
import sys; sys.path.insert(0,'/tmp'); from cadres import *
from scipy.optimize import least_squares as ls
L=[]; P=[]
for f in range(256,283,3):
    i=orig(f).astype(np.float32); g=cv2.GaussianBlur(i[...,1],(0,0),sigmaX=6,sigmaY=2)
    for x in range(110,470,40):
        c=g[1075:1278,x]; d=np.gradient(cv2.GaussianBlur(c.reshape(-1,1),(1,1),0).ravel()); j=int(d.argmax()); 
        if d[j]>.8: P.append((f,x,1075+j,round(float(d[j]),1)))
for f in range(256,283,3): print(f,[(x,y) for a,x,y,d in P if a==f])
def reste(q,b):
    e=[]
    for f,x,y,_ in P:
        m=pose('calD',f); X=np.linspace(-3.9,3.9,40); w=np.stack([X,np.full(40,q[1]),np.full(40,q[2] if len(q)>2 else .1)],1)@rot(*m[3:]).T+m[:3]; N=np.array([0,1,-b])/np.hypot(1,b); d=(w-np.array([0,q[0],0]))@N; r=w-2*d[:,None]*N; s=D/(D-r[:,2]); u=(540+r[:,0]*100*s)/1.5; v=(960-r[:,1]*100*s)/1.5; o=np.argsort(u); e.append(np.interp(x,u[o],v[o])-y)
    return np.array(e)
for b in (0,.08,.15,.2):
    for yb in (-3.905,-4.135): z=ls(lambda q:reste((q[0],yb),b),[-7.4],loss='soft_l1'); print('b',b,'bas',yb,'Y %.3f'%z.x[0],'reste médian',round(float(np.median(np.abs(z.fun))),1),'biais par image',[round(float(np.mean([v for v,p in zip(reste((z.x[0],yb),b),P) if p[0]==f] or [0])),1) for f in range(256,283,6)])
