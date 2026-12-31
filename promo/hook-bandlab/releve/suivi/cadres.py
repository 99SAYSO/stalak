# couleurs du bord des téléphones (anneau de face + flanc), prises sur l'original image par image et rangées dans une seule image par plan
# une tuile par image : 236 points du tour en largeur ; lignes = anneau (0 à off) puis flanc (0 à prof)
import sys; sys.path.insert(0,'/tmp'); from ajuste import *; from deroule import tour,lire
import json
ICI='/home/user/stalak/promo/hook-bandlab/assets/'; V=json.load(open(ICI+'mouv.json')); PAS=.02
def note(f): # la petite note noire du bas, à ne pas recopier
    i=orig(f).astype(int); d=(i.max(2)<34).astype(np.uint8); d[:900]=0; d[1120:]=0; n,l,s,c=cv2.connectedComponentsWithStats(cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))); return [s[j][:4] for j in range(1,n) if s[j][4]>9000 and s[j][2]>400]
def pose(n,f): v=V[n]; return np.array(v['v'][f-v['a']][:6])
def pj(m,Q): w=np.asarray(Q)@rot(*m[3:]).T+m[:3]; s=D/(D-w[...,2]); return np.stack([(540+w[...,0]*100*s)/1.5,(960-w[...,1]*100*s)/1.5],-1),w
def tuile(n,f,W,H,R,off,prof,cache=None):
    m=pose(n,f); P,N=tour(W,H,R); im=orig(f); t=np.arange(0,off+1e-6,PAS); A=P[None]+N[None]*t[:,None,None]; A=np.concatenate([A,np.zeros((*A.shape[:2],1))],-1); d=np.arange(0,prof+1e-6,PAS); B=P+N*off; Q=np.concatenate([np.repeat(B[None],len(d),0),-d[:,None,None]*np.ones((1,len(B),1))],-1); X=np.concatenate([A,Q]); p,w=pj(m,X); c=lire(im,p).astype(np.float32)
    nw=np.c_[N,np.zeros(len(N))]@rot(*m[3:]).T; vu=((np.array([0,0,D])-w)*nw[None]).sum(-1)>.6; vu[:len(t)]=True; ok=vu&(p[...,0]>1)&(p[...,0]<718)
    for x,y,a,b in note(f): ok&=~((p[...,0]>x-4)&(p[...,0]<x+a+4)&(p[...,1]>y-5)&(p[...,1]<y+b+5))
    if cache is not None: ok&=~cache(f,p)
    return c,ok,vu,len(t)
def remplit(C,OK,VU,prefere): # trous : l'image la plus proche où ce point est visible (12 au plus), puis le point symétrique ou le voisin
    n=len(C); C=C.copy(); fait=OK.copy()
    for k in range(1,prefere+1):
        for s in (-k,k):
            a=np.arange(n); b=a+s; ok=(b>=0)&(b<n); a,b=a[ok],b[ok]; m=~fait[a]&OK[b]; T=C[a]; T[m]=C[b][m]; C[a]=T; g=fait[a]; g|=m; fait[a]=g
    return C,fait
def bouche(c,ok,axes): # ce qui reste : moyenne pondérée des voisins le long du tour (boucle fermée)
    w=ok.astype(np.float32); o=c.copy()
    for s in (1.5,4,10,25,60):
        k=lambda a:cv2.GaussianBlur(np.concatenate([a,a,a],1),(0,0),sigmaX=s,sigmaY=.01 if s<25 else 1)[:,a.shape[1]:2*a.shape[1]]
        z=k(w); m=(~ok)&(z>.02); v=k(c*w[...,None])/np.maximum(z,1e-6)[...,None]; o[m]=v[m]; ok=ok|m
        if ok.all(): break
    return o
