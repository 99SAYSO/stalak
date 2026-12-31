# profondeur de la barre et de la planche : bords gauche/droite vus dans le plan de la page, sur des images de rotations différentes
import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue,rot,D
from scipy.optimize import least_squares
K=220; U0,V0,U1,V1=-4.3,-4.5,4.3,5.4; p,zl=.35,.12
def bord(q,rows,g,x0,x1):
    r=[]
    for y in rows:
        L=q[y].astype(int); fond=(L[:,2]>150)&(L[:,1]<40)&(L[:,0]<48)
        xs=range(x0,x1) if g else range(x1,x0,-1)
        for x in xs:
            if not fond[x] and not fond[x+(2 if g else -2)]: r.append(x); break
    return np.median(r)/K+U0 if len(r)>len(rows)*.5 else np.nan
F=[235,236,237,238,239,246,247,254,256,258,260,262,264,266,268,270,272,274,276,278,280,282]; M={}
for f in F:
    q=vue(cv2.imread('/tmp/rh/%04d.png'%f),pose('calD',f),p,zl,U0,V0,U1,V1,K)
    y=lambda v:int((V1-v)*K); rp=range(y(2.4),y(1.6),4); rb=range(y(4.65),y(4.4),2)
    M[f]=[bord(q,rb,1,2,200),bord(q,rb,0,1700,1888),bord(q,rp,1,60,260),bord(q,rp,0,1640,1860)]
    print(f,np.round(np.degrees(pose('calD',f)[3:6]),2),np.round(pose('calD',f)[:3],2),np.round(M[f],3))
def proj(f,u,v,z): # point local (u,v,z) -> coordonnée u dans le plan zl
    m=pose('calD',f); R=rot(*m[3:6]); W=R@np.array([u,v,z-p])+m[:3]; C=np.array([0,0,D]); d=W-C; n=R[:,2]; O=R@np.array([0,0,zl-p])+m[:3]; t=((O-C)@n)/(d@n); return R.T@(C+t*d-m[:3])
for k,(nom,v) in enumerate((('barre gauche',4.52),('barre droite',4.52),('planche gauche',2.0),('planche droite',2.0))):
    ok=[f for f in F if not np.isnan(M[f][k])]
    r=least_squares(lambda a:[proj(f,a[0],v,a[1])[0]-M[f][k] for f in ok],[M[264][k],0],loss='soft_l1',f_scale=.01); print(nom,'u %.3f z %.3f'%tuple(r.x),'reste %.4f'%np.sqrt(np.mean(r.fun**2)),len(ok))
