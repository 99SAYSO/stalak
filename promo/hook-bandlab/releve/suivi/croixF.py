import sys; sys.path.insert(0,'/tmp')
from rect import *
from scipy.optimize import minimize
q1=lambda d:np.clip(.5-d,0,1)
def fit(n):
    pas=.0146; q=redresse(g('/tmp/rh/%04d.png',n),n,3.45-1.1,3.45+1.1,3.45-1.1,3.45+1.1,pas,1.3).astype(np.float32).mean(2); H,W=q.shape; y,x=np.mgrid[0:H,0:W].astype(np.float32); X=(x+.5)*pas-1.1; Y=1.1-(y+.5)*pas; w=(np.hypot(X,Y)<1.02).astype(np.float32)
    def f(p):
        cx,cy,L,T,ro,a,fl,ky=p
        if not(1.2<L<2.2 and .2<T<.7 and .01<ro<=T/2 and .2<fl<4 and .8<ky<1.2): return 1e6
        m=np.zeros_like(q); dx=X-cx; dy=(Y-cy)/ky
        for k in (1,-1):
            t=a+k*np.pi/4; u=np.abs(dx*np.cos(t)+dy*np.sin(t))-(L/2-ro); v=np.abs(-dx*np.sin(t)+dy*np.cos(t))-(T/2-ro); d=np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)-ro; m=np.maximum(m,q1(d/pas))
        m=cv2.GaussianBlur(m,(0,0),fl); M=np.stack([np.ones(m.size),m.ravel(),(X*1.).ravel(),(Y*1.).ravel()],1); W_=w.ravel(); c,*_=np.linalg.lstsq(M*W_[:,None],q.ravel()*W_,rcond=None); r=(M@c-q.ravel())*W_; f.c=c; return float(np.minimum(r**2,1600).sum()/W_.sum())
    b=min((minimize(f,[0,0,L,.4,.12,0,1.2,1.],method='Nelder-Mead',options=dict(maxiter=1500,xatol=1e-3,fatol=1e-3)) for L in (1.55,1.75)),key=lambda z:z.fun); f(b.x); print(n,'centre',np.round(b.x[:2]+3.45,3),'L',round(b.x[2],3),'T',round(b.x[3],3),'coin',round(b.x[4],3),'angle',round(np.degrees(b.x[5]),1),'flou',round(b.x[6],2),'ky',round(b.x[7],3),'écart',round(b.fun**.5,1),'niveaux',np.round(f.c),flush=True)
for n in [int(v) for v in sys.argv[1].split(',')]: fit(n)
