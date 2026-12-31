# refE.py : hauteur et pente du sol du plan E, retrouvées en superposant le bas du téléphone et son reflet
import sys; sys.path.insert(0,'/tmp'); import numpy as np,cv2
from portE import pose,F,D; from scipy.optimize import minimize
FF=[284,286,288,290,292,295,298,301,304,307,310,312]; x=np.linspace(-2.2,2.2,90); y=np.linspace(-4.70,-1.6,125); XX,YY=np.meshgrid(x,y); P=np.stack([XX.ravel()-.049,YY.ravel()+.137,np.full(XX.size,-.547)],1)
def proj(W): s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
A={};B={};WW={}
for f in FF:
    R,t=pose(f); W=P@R.T+t; WW[f]=W; p=proj(W).astype(np.float32)*1.5; a=cv2.imread('/tmp/im5/%04d.jpg'%f)[...,1].astype(np.float32); a=cv2.GaussianBlur(a,(0,0),5); A[f]=cv2.remap(a,p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0]; B[f]=cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f)[...,1].astype(np.float32),(0,0),1.2)
def refl(W,m): # m = hauteur, pente en z, pente en x : y = m0 + m1 z + m2 x
    n=np.array([-m[2],1,-m[1]]); k=1/np.linalg.norm(n); n=n*k; d=(W@n)-m[0]*k; return W-2*d[:,None]*n
def score(m,f,det=False):
    q=proj(refl(WW[f],m)).astype(np.float32); ok=(q[:,1]>1096)&(q[:,1]<1276)&(q[:,0]>2)&(q[:,0]<717); 
    if ok.sum()<300: return 0
    b=cv2.remap(B[f],q[None,:,0],q[None,:,1],cv2.INTER_LINEAR)[0][ok]; a=A[f][ok]; a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-6))
if __name__=='__main__':
    for m0 in (-7.95,-7.86,-7.8): print(m0,[round(score((m0,0,0),f),3) for f in FF])
    tot=lambda m,L=FF: -np.mean([score(m,f) for f in L])
    best=None
    for m0 in np.arange(-8.1,-7.5,.06):
        for m1 in np.arange(-.16,.17,.04):
            for m2 in (-.02,0,.02):
                v=tot((m0,m1,m2)); best=min(best,(v,m0,m1,m2)) if best else (v,m0,m1,m2)
    print('grille',best); r=minimize(tot,best[1:],method='Nelder-Mead',options=dict(xatol=1e-4,fatol=1e-5,initial_simplex=np.array([best[1:],[best[1]+.03,best[2],best[3]],[best[1],best[2]+.02,best[3]],[best[1],best[2],best[3]+.01]]))); print('toutes',r.x.round(4),-r.fun)
    for f in FF:
        q=minimize(lambda m: -score(m,f),r.x,method='Nelder-Mead',options=dict(xatol=1e-4,fatol=1e-5,initial_simplex=np.array([r.x,r.x+[.03,0,0],r.x+[0,.02,0],r.x+[0,0,.01]]))); print(f,q.x.round(4),round(-q.fun,4),'commun',round(score(r.x,f),4))
