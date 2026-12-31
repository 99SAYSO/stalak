# place, taille, angle et flou de la petite croix (rangée 0, colonne 2) du mur dans l'original
import cv2,numpy as np,json
from scipy.optimize import minimize
VOL=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json')); MF,MA,MB,ME=VOL["mur"][0]
def ecr(n,x,y): a,b,e=[np.interp(n,MF,q) for q in (MA,MB,ME)]; return e*(x-240)+240+a,e*(y-386)+386+b,e
yy,xx=np.mgrid[0:1280,0:720].astype(np.float32)
def dessin(cx,cy,s,ang,fl,X0,Y0,X1,Y1):
    x,y=xx[Y0:Y1,X0:X1]+.5-cx,yy[Y0:Y1,X0:X1]+.5-cy; r=np.hypot(x,y); q=lambda d:np.clip(.5-d,0,1)
    dis=q(r-32*s); no=q(r-21.5*s); m=np.zeros_like(r)
    for k in (1,-1):
        t=ang+k*np.pi/4; u=np.abs(x*np.cos(t)+y*np.sin(t))-15*s; v=np.abs(-x*np.sin(t)+y*np.cos(t))-3.5*s; m=np.maximum(m,q(np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)-6*s))
    return [cv2.GaussianBlur(p,(0,0),max(.3,fl)) for p in (dis,no,m*no)]
def cout(p,q,B,W):
    P=dessin(*p,*B); M=np.stack([np.ones_like(q).ravel(),*[k.ravel() for k in P]],1); w=W.ravel(); c,*_=np.linalg.lstsq(M*w[:,None],q.ravel()*w,rcond=None); return float((((M@c-q.ravel())*w)**2).sum()/w.sum()),c
import sys
for n in [int(v) for v in sys.argv[1].split(",")]:
    i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32).mean(2); x,y,e=ecr(n,468,222); B=(int(x)-42,204,int(x)+42,247); q=i[B[1]:B[3],B[0]:B[2]]; W=np.ones_like(q)
    best=None
    for dx in (-12,0,12):
        for dy in (-8,2):
            for s in (.8,1.):
                r=minimize(lambda p:cout(p,q,B,W)[0]+(1e3 if not(.5<p[2]<1.5 and .3<p[4]<5) else 0),[x+dx,y+dy,s,0,2],method='Nelder-Mead',options={'maxiter':350,'xatol':.02,'fatol':.01})
                if best is None or r.fun<best.fun: best=r
    c=cout(best.x,q,B,W)[1]; print(n,'prévu',round(x,1),round(y,1),'trouvé',np.round(best.x[:2],1),'taille',round(best.x[2],2),'angle',round(np.degrees(best.x[3]),1),'flou',round(best.x[4],2),'écart',round(best.fun**.5,1),'niveaux',np.round(c))
