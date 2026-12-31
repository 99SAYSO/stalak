# flou du mur image par image : bord du bas de deux icônes, modèle « face claire, tranche sombre, mur » passé dans un flou
import sys; sys.path.insert(0,'/tmp')
from plaqueI import *
from math import erf
from scipy.optimize import least_squares
R=140
def profil(n,nom):
    r,c=int(nom[1]),int(nom[3]); i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); ro=cv2.dilate((((i[:,:,2]-i[:,:,1])>45)|(i.max(2)<70)).astype(np.uint8),np.ones((9,9)))>0; g=i.mean(2); g[ro]=np.nan
    F,dx,dy,ds=V[0 if n<200 else 1]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; an=np.radians(2.55*np.sin(21*n/30+ph(r,c))); X,Y=np.meshgrid(np.arange(-35,36,1.),np.arange(72,126,1.)); x=C[nom][0]+np.cos(an)*X-np.sin(an)*Y; y=C[nom][1]+np.sin(an)*X+np.cos(an)*Y
    return np.nanmedian(cv2.remap(g,(240+a+e*(x-240)).astype(np.float32),(386+b+e*(y-386)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=np.nan),1)
y=np.arange(72,126,1.); Phi=np.vectorize(lambda v:.5*(1+erf(v/2**.5)))
for nom,T in (('r1c1',None),('r1c2',None),('r1c3',None)):
    o=[]
    for n in list(range(0,81,6))+list(range(539,586,6)):
        p=profil(n,nom); ok=np.isfinite(p)
        if ok.sum()<45: continue
        f=lambda q:(q[0]*(1-Phi((y-q[3])/q[5]))+q[1]*(Phi((y-q[3])/q[5])-Phi((y-q[4])/q[5]))+q[2]*Phi((y-q[4])/q[5])-p)[ok]
        s=min((least_squares(f,[p[ok][0],q0,p[ok][-1],91,99,3],bounds=([150,100,150,80,90,.8],[255,215,255,97,112,9])) for q0 in (150,)),key=lambda s:s.cost); q=s.x; o.append(f'{n}:s{q[5]:.1f} T{q[1]:.0f} {q[3]:.0f}-{q[4]:.0f}')
    print(nom,' | '.join(o))
