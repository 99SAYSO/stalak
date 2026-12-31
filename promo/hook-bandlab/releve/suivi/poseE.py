# poseE.py : pose exacte du portique (poutre + poteaux) à chaque image, d'après ses bords sur l'original
import cv2,numpy as np,json,sys; sys.path.insert(0,'/tmp'); from fente import T,D,proj
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
F=list(range(283,345))
def M(f): m=np.array(T[str(f)]).reshape(4,4).T; R=m[:3,:3]; t=m[:3,3]+R@np.array([.049,-.137,.795]); return R,t
def px(R,t,P): W=(R@np.atleast_2d(P).T).T+t; s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
# bords : (nom, point local, direction dehors)
B=[('g',(-3.785,y,1.),(-1,0)) for y in (5.35,5.75,6.15)]+[('d',(3.79,y,1.),(1,0)) for y in (5.35,5.75,6.15)]+[('h',(x,6.5,1.),(0,1)) for x in (-3.3,-2.6,-1.9,1.9,2.6,3.3)]+[('pg',(-3.6,y,.3),(-1,0)) for y in (4.2,3.2,2.2,1.2)]+[('pd',(3.575,y,.3),(1,0)) for y in (4.2,3.2,2.2,1.2)]
mes={}
for f in F:
    im=cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32); s=cv2.GaussianBlur(im[...,2]-.5*im[...,1]-.5*im[...,0],(0,0),.7); R,t=M(f); o=[]
    for n,P,d in B:
        p0=px(R,t,P)[0]; dd=np.array([d[0],-d[1]],float); u=np.arange(-9,12,.25); acc=[]
        for k in np.linspace(-4,4,5):
            q=p0+dd*u[:,None]+np.array([dd[1],dd[0]])*k; acc.append(cv2.remap(s,q[None,:,0].astype(np.float32),q[None,:,1].astype(np.float32),cv2.INTER_LINEAR)[0])
        v=np.mean(acc,0); fond=np.median(v[-10:]); c=v>.5*fond; i=len(u)-1
        while i>0 and c[i]: i-=1
        if i<=0 or i>=len(u)-2 or fond<60: o.append(None); continue
        w=(.5*fond-v[i])/(v[i+1]-v[i]); o.append(float(u[i]+.25*w))
    mes[f]=o
A=np.array([[np.nan if v is None else v for v in mes[f]] for f in F]); np.set_printoptions(linewidth=220,precision=1,suppress=True)
print([b[0] for b in B]); 
for i in range(0,len(F),6): print(F[i],A[i])
np.save('/tmp/bordsE.npy',A)
