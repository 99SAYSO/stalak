import cv2,numpy as np,json
from scipy.optimize import minimize
from scipy.ndimage import map_coordinates
F,D=1858.7,27.88; MV=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))
def rot(rx,ry,rz):
    a,b=np.cos(rx),np.sin(rx); X=np.array([[1,0,0],[0,a,-b],[0,b,a]]); a,b=np.cos(ry),np.sin(ry); Y=np.array([[a,0,b],[0,1,0],[-b,0,a]]); a,b=np.cos(rz),np.sin(rz); return X@Y@np.array([[a,-b,0],[b,a,0],[0,0,1]])
def contour(W,H,R,n=70):
    # points du rectangle arrondi de la face avant, avec leur normale
    P=[];N=[]
    for (x0,y0),(x1,y1),nn in(((-W/2+R,H/2),(W/2-R,H/2),(0,1)),((W/2,H/2-R),(W/2,-H/2+R),(1,0)),((W/2-R,-H/2),(-W/2+R,-H/2),(0,-1)),((-W/2,-H/2+R),(-W/2,H/2-R),(-1,0))):
        m=int(n*np.hypot(x1-x0,y1-y0)/H)+8
        for u in np.linspace(0,1,m): P.append((x0+(x1-x0)*u,y0+(y1-y0)*u,0)); N.append((*nn,0))
    for cx,cy,a0 in((W/2-R,H/2-R,0),(-W/2+R,H/2-R,90),(-W/2+R,-H/2+R,180),(W/2-R,-H/2+R,270)):
        for a in np.radians(np.linspace(a0+8,a0+82,9)): P.append((cx+R*np.cos(a),cy+R*np.sin(a),0)); N.append((np.cos(a),np.sin(a),0))
    return np.array(P),np.array(N)
def proj(P): Z=D-P[:,2]; return np.stack([360+F*P[:,0]/Z,640-F*P[:,1]/Z],1)
class Im:
    def __init__(s,n,fl=1.3,jaune=True,src='/tmp/rh/%04d.png'):
        g=cv2.imread(src%n); g=g if g.shape[1]==720 else cv2.resize(g,(720,1280),interpolation=cv2.INTER_AREA); f=cv2.GaussianBlur(g.astype(np.float32),(0,0),fl); gx=[cv2.Sobel(f[:,:,c],cv2.CV_32F,1,0) for c in range(3)]; gy=[cv2.Sobel(f[:,:,c],cv2.CV_32F,0,1) for c in range(3)]; s.gx,s.gy=np.stack(gx),np.stack(gy)
        m=((g[:,:,2]>170)&(g[:,:,1]>150)&(g[:,:,0]<110)).astype(np.uint8) if jaune else np.zeros(g.shape[:2],np.uint8); s.m=cv2.dilate(m,np.ones((9,9),np.uint8)).astype(np.float32)
    def force(s,q,nq):
        c=[q[:,1],q[:,0]]; return np.minimum(np.max([np.abs(map_coordinates(s.gx[k],c,order=1)*nq[:,0]+map_coordinates(s.gy[k],c,order=1)*nq[:,1]) for k in range(3)],0),160)
def score(I,p,P,N,cache=None,caption=False):
    R=rot(*p[3:]); X=P@R.T+p[:3]; q=proj(X); q2=proj(X+N@R.T*.02); nq=q2-q; nq/=np.linalg.norm(nq,axis=1)[:,None]+1e-9
    ok=(q[:,0]>2)&(q[:,0]<717)&(q[:,1]>2)&(q[:,1]<1277)
    if cache is not None: ok&=cv2.pointPolygonTest is not None; ok&=np.array([cv2.pointPolygonTest(cache,(float(a),float(b)),False)<0 for a,b in q])
    ok&=map_coordinates(I.m,[np.clip(q[:,1],0,1279),np.clip(q[:,0],0,719)],order=0)<.5
    if caption: ok&=~((q[:,1]>980)&(q[:,1]<1066)&(q[:,0]<492))
    if ok.sum()<25: return 0,ok,q
    return float(I.force(q[ok],nq[ok]).mean()),ok,q
def ajuste(I,p0,P,N,libre,pas,cache=None,caption=False,tenue=None,n=1,larg=None,maxi=500):
    p0=np.array(p0,float); libre=list(libre); best=None
    def f(v):
        p=p0.copy(); p[libre]=v; s=score(I,p,P,N,cache,caption)[0]
        if tenue is not None: s-=float((((v-p0[libre])/np.array(tenue))**2).sum())
        return -s
    for i in range(n):
        v0=p0[libre]+(0 if i==0 else (np.random.RandomState(i).rand(len(libre))*2-1)*np.array(larg)); r=minimize(f,v0,method='Nelder-Mead',options=dict(initial_simplex=v0+np.vstack([np.zeros(len(libre)),np.diag(pas)]),maxiter=maxi,xatol=1e-3,fatol=.02))
        if best is None or r.fun<best.fun: best=r
    p=p0.copy(); p[libre]=best.x; return p,-best.fun
