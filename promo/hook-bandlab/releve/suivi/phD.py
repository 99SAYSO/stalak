import sys; sys.path.insert(0,'/tmp')
import cv2,numpy as np,json,math
from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates
from corD import R,D
f=640/math.tan(math.radians(19)); W,H=6.94,7.84
def pts(m,P):
    r=R(*m[3:6]); q=P@r.T+np.array(m[:3]); z=D-q[:,2]; return 360+f*q[:,0]/z,640-f*q[:,1]/z
C=np.array([[-W/2,H/2,0],[W/2,H/2,0],[W/2,-H/2,0],[-W/2,-H/2,0]])
G={}
def img(n,s):
    if (n,s) not in G: G[n,s]=cv2.GaussianBlur(cv2.cvtColor(cv2.imread(f'rh/{n:04d}.png'),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),s)
    return G[n,s]
gx,gy=np.meshgrid(np.linspace(-W/2*.97,W/2*.97,56),np.linspace(H/2*.97,-H/2*.97,64)); P=np.c_[gx.ravel(),gy.ravel(),0*gx.ravel()]
def lire(n,m,s):
    x,y=pts(m,P); ok=(x>4)&(x<715)&(y>4)&(y<1275); return map_coordinates(img(n,s),[y,x],order=1,mode='nearest'),ok
def deq(q):
    q=np.array(q,float); g=lambda m:(np.array(pts(m,C)).T-q).ravel(); return least_squares(g,[0,-1.5,1,-.15,-.05,0]).x
def suis(n0,m0,masq,suite,ref=None,vit=True):
    out={n0:np.array(m0,float)}; prev=[np.array(m0,float)]
    T={s:lire(n0,m0,s)[0] for s in(14,7,4)}; M=masq(P)&lire(n0,m0,4)[1]
    for n in suite:
        m=2*prev[-1]-prev[-2] if len(prev)>1 else prev[-1].copy()
        for s in(14,7,4):
            def g(x):
                v,ok=lire(n,x,s); k=M&ok; e=np.where(k,(v-T[s])/40,0); return np.r_[np.sqrt(np.log1p(e*e/2)*2)*np.sign(e),2.5*(x[2]-m[2])*.3,(x[3]-m[3])*6,(x[4]-m[4])*10]
            m1=least_squares(g,m,diff_step=1e-3,x_scale=[1,1,2,.2,.2,.1]).x; m=m1
        v,ok=lire(n,m,4); k=M&ok; e=np.median(np.abs(v-T[4])[k]); prev.append(m); out[n]=m
        print(n,np.round(m,2).tolist(),'vus',int(k.sum()),'ecart',round(float(e),1),np.round(np.array(pts(m,C)).T).astype(int).tolist())
    return out
if __name__=='__main__':
    m=deq([[126,518],[581,516],[583,1047],[109,1036]]); print('repos 239',np.round(m,3)); print(np.round(np.array(pts(m,C)).T).tolist())
    a=suis(239,m,lambda p:~((p[:,0]>.6)&(p[:,1]<-1.3)),range(240,250))
    json.dump({n:v.tolist() for n,v in a.items()},open('p20.json','w'))
