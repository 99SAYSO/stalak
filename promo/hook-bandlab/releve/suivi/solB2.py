import sys; sys.path.insert(0,'/tmp'); from solA import *
from multiprocessing import Pool
def lum(i): return .114*i[...,0]+.587*i[...,1]+.299*i[...,2]
def flou(L,m,s):  # flou qui ignore les zones masquées
    a=cv2.GaussianBlur(L*m,(0,0),s); b=cv2.GaussianBlur(m.astype(np.float32),(0,0),s); return a/np.maximum(b,1e-3)
XC,YC,E=360.,1040.,360.
xs,ys=np.meshgrid(np.arange(-60,780,3.),np.arange(958,1190,3.)); U=(xs-XC)/E; V=(ys-YC)/E
def W(p):  # référence -> image
    a,b,c,d,e,f,g,h=p; w=1+g*U+h*V; return ((1+a)*U+b*V+c)/w*E+XC,(d*U+(1+e)*V+f)/w*E+YC
def lire(I,x,y,b=0): return cv2.remap(I,x.astype(np.float32),(y-Y0).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=b)
def prep(f,s=2.):
    i=img(f); m=masque(i); L=flou(lum(i),m,s); return L,m.astype(np.float32)
def cale(L,m,T,M,p,n=30,libre=8):
    p=np.array(p,float); gy,gx=np.gradient(L)
    def r(p):
        x,y=W(p); w=(lire(m,x,y)>.98)*(M>.5)*(x>0)*(x<719)*(y>Y0+3)*(y<1279); return lire(L,x,y)-T,w,x,y
    lam=1e-3; d,w,x,y=r(p); c0=(np.minimum(np.abs(d),8)**2*w).sum()/max(w.sum(),1)
    for k in range(n):
        Gx,Gy=lire(gx.astype(np.float32),x,y),lire(gy.astype(np.float32),x,y); J=[]
        for q in range(libre):
            e=np.zeros(8); e[q]=1e-3; x2,y2=W(p+e); J.append((Gx*(x2-x)+Gy*(y2-y))/1e-3)
        J=np.stack([j.ravel() for j in J],1); ww=(w*(1/(1+(d/5)**2))).ravel(); d1=d-(0); A=(J*ww[:,None]).T@J; B=(J*ww[:,None]).T@d1.ravel(); ok=False
        for _ in range(6):
            s=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-6),B); q=p.copy(); q[:libre]-=s; d2,w2,x2,y2=r(q); c=(np.minimum(np.abs(d2),8)**2*w2).sum()/max(w2.sum(),1)
            if c<c0-1e-6: ok=True; break
            lam*=5
        if not ok: break
        fini=c0-c<1e-4; p,d,w,x,y,c0=q,d2,w2,x2,y2,c; lam=max(lam/8,1e-6)
        if fini: break
    return p,c0**.5,w.sum()/w.size
