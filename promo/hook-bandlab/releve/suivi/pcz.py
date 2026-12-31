import cv2,numpy as np,json,sys
from scipy.optimize import minimize
VOL=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json')); MF,MA,MB,ME=VOL['mur'][0]
def ecr(n,x,y): a,b,e=[np.interp(n,MF,q) for q in (MA,MB,ME)]; return e*(x-240)+240+a,e*(y-386)+386+b,e
COLS=[-136,122,380,636]; RANGS=[312,591,871]
def prevu(n,r,c,ox=88,oy=-90):
    a=np.radians(2.55)*np.sin(21*n/30+1.13+2.1*(c-1+r)); return ecr(n,COLS[c]+ox*np.cos(a)-oy*np.sin(a),RANGS[r]+ox*np.sin(a)+oy*np.cos(a))
yy,xx=np.mgrid[0:1280,0:900].astype(np.float32)
q1=lambda d:np.clip(.5-d,0,1)
def dessin(cx,cy,s,fl,B):
    X0,Y0,X1,Y1=B; x,y=xx[Y0-6:Y1+6,X0-6:X1+6]+.5-cx,yy[Y0-6:Y1+6,X0-6:X1+6]+.5-cy; r=np.hypot(x,y); dis=q1(r-32*s); no=q1(r-21.5*s); m=np.zeros_like(r)
    for k in (1,-1):
        t=k*np.pi/4; u=np.abs(x*np.cos(t)+y*np.sin(t))-15*s; v=np.abs(-x*np.sin(t)+y*np.cos(t))-3.5*s; m=np.maximum(m,q1(np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)-6*s))
    return [cv2.GaussianBlur(p,(0,0),max(.3,fl))[6:-6,6:-6] for p in (dis,no,m*no)]
def cout(p,q,B,w):
    P=dessin(p[0],p[1],p[2],p[3],B); M=np.stack([np.ones_like(q).ravel(),*[k.ravel() for k in P]],1); w=w.ravel(); c,*_=np.linalg.lstsq(M*w[:,None],q.ravel()*w,rcond=None); return float((((M@c-q.ravel())*w)**2).sum()/w.sum()),c
if __name__=='__main__':
    r,c=int(sys.argv[1]),int(sys.argv[2]); ini={(0,2):{0:(503.7,229.4),5:(488,226),10:(474.7,221),15:(466,217),20:(459.8,213.6),25:(457,210),30:(456.5,207),35:(457,205),40:(459.1,203.8),45:(461,203),50:(462.7,203)}}.get((r,c))
    for n in [int(v) for v in sys.argv[3].split(',')]:
        i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32).mean(2); x,y,e=prevu(n,r,c); x0,y0=ini[n] if ini else (x,y); B=[max(0,int(x0)-36),max(204 if r==0 and c==2 else 0,int(y0)-36),min(720,int(x0)+36),min(247 if r==0 and c==2 else 1280,int(y0)+36)]; q=i[B[1]:B[3],B[0]:B[2]]; w=np.ones_like(q); best=None
        for dx in ((0,) if ini else (-8,0,8)):
            for dy in ((0,) if ini else (-8,0)):
                for fl in (1.5,):
                    z=minimize(lambda p:cout(p,q,B,w)[0]+(1e4 if not(.75<p[2]<1.2 and .3<p[3]<5) else 0),[x0+dx,y0+dy,.97,fl],method='Nelder-Mead',options={'maxiter':200,'xatol':.03,'fatol':.02})
                    if best is None or z.fun<best.fun: best=z
        p=best.x; lv=cout(p,q,B,w)[1]; print(r,c,n,'prévu',round(x,1),round(y,1),'trouvé',np.round(p[:2],1),'d',np.round((p[0]-x,p[1]-y),1),'taille',round(p[2],2),'flou',round(p[3],2),'écart',round(best.fun**.5,1),'niveaux',np.round(lv),flush=True)
