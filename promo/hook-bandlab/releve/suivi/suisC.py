# suit la croix de l'original : centre et taille du disque noir, image par image (limite noir / blanc le long de rayons)
import sys; sys.path.insert(0,'/tmp')
from rect import *
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d
def modele(n):
    k='icJ' if n>300 else 'icA'; R,p=pose(n); L=[3.582,3.405,1.19] if n>300 else [3.506,3.518,1.05]; e=1. if n>300 else 1.012
    V=R@(np.array(L)*[1.017,1.022,1])+p; h=D/(D-V[2]); return R,V,h*e
def cercle(R,V,he,r,th):
    c=np.stack([np.cos(th)*r,np.sin(th)*r,np.zeros_like(th)+.325],1)@R.T; h0=D/(D-V[2]); P=np.array([V[0]*h0/he,V[1]*h0/he,D*(1-1/he)])+c; s=D/(D-P[:,2]); return np.stack([(P[:,0]*s*100+540)/1.5,(960-P[:,1]*s*100)/1.5],1)
TH=np.radians(np.arange(0,360,4))
def rayon(i,R,V,he,dx,dy,sc):
    q=cv2.cvtColor(i,cv2.COLOR_BGR2GRAY).astype(np.float32); C=cercle(R,V,he,0,TH)[0]+[dx,dy]; B=cercle(R,V,he,1.222,TH)-cercle(R,V,he,0,TH)[0]; t=np.arange(.86,1.17,.01); X=C[0]+np.outer(t,B[:,0])*sc; Y=C[1]+np.outer(t,B[:,1])*sc
    v=cv2.remap(cv2.GaussianBlur(q,(0,0),.7),X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC); o=np.full(len(TH),np.nan)
    for a in range(len(TH)):
        l=v[:,a]; b=l[:8].mean()
        if b>120 or l[:6].max()>140: continue
        w=l[8:].max(); 
        if w<185: continue
        s=(b+min(w,235))/2; j=np.where(l>s)[0]
        if len(j) and j[0]>0: j=j[0]; o[a]=t[j-1]+.01*(s-l[j-1])/(l[j]-l[j-1])
    return o,C,B
def mesureC(f,n,dbg=0):
    i=cv2.imread(f%n); 
    if i.shape[1]==1080: i=cv2.resize(cv2.GaussianBlur(i,(0,0),.8),(720,1280),interpolation=cv2.INTER_AREA)
    R,V,he=modele(n); p=np.array([0,0,1.])
    for tour in range(4):
        o,C,B=rayon(i,R,V,he,*p); k=np.isfinite(o)
        if k.sum()<14: return [np.nan]*4
        P=C+(B*p[2])[k]*o[k][:,None]; nor=B[k]/np.linalg.norm(B[k],axis=1)[:,None]; C0=C-p[:2]
        fun=lambda x:((P-(C0+x[:2]+B[k]*x[2]))*nor).sum(1)
        r=least_squares(fun,p,loss='soft_l1',f_scale=.4); p=r.x
    return [*(C0+p[:2]),p[2]*he,np.abs(fun(p)).mean()] if not dbg else (p,k.sum())
if __name__=='__main__':
    f='/tmp/rh/%04d.png' if len(sys.argv)<3 else sys.argv[2]+'/%04d.jpg'
    for n in eval(sys.argv[1]):
        m=mesureC(f,n); R,V,he=modele(n); C=cercle(R,V,he,0,TH)[0]; print(n,'écart au modèle dx %.2f dy %.2f échelle %.4f résidu %.2f'%(m[0]-C[0],m[1]-C[1],m[2]/he,m[3]))
