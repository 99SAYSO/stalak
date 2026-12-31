# fonds mesurés : pour chaque plan, le dégradé du mur et du sol de l'original, objets et textes retirés, trous comblés en douceur
import cv2,numpy as np,json,sys,glob,os,re
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import cg
GX,GY=36,64; PAS=20
HOR=json.load(open('/tmp/horizons.json')) # image -> [gauche, droite] en px 720
def horizon(n,x): a,b=HOR[str(n)]; return a+(b-a)*x/720
def donnees(n):
    o=cv2.imread('/tmp/rh/%04d.png'%n); p=cv2.imread('/tmp/mq/plein/%04d.jpg'%n).astype(int); v=cv2.imread('/tmp/mq/vide/%04d.jpg'%n).astype(int)
    e=np.abs(p-v).max(2); m=(e>7).astype(np.uint8); hb=int(horizon(n,360)/2)+4; m[hb:]=(e[hb:]>3); m=cv2.dilate(m,np.ones((3,3),np.uint8)); m=cv2.resize(m,(720,1280),interpolation=cv2.INTER_NEAREST); m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    f=cv2.GaussianBlur(o.astype(np.float32),(0,0),1.5); g=np.max([np.hypot(cv2.Sobel(f[:,:,c],cv2.CV_32F,1,0),cv2.Sobel(f[:,:,c],cv2.CV_32F,0,1)) for c in range(3)],0)/4
    t=(g>6).astype(np.uint8); t|=(f.min(2)>(100 if n<345 else 118)).astype(np.uint8); hx=np.arange(720); hy=horizon(n,hx); Y=np.arange(1280)[:,None]; bande=np.abs(Y-hy[None,:])<9; t[bande]=0; t=cv2.dilate(t,np.ones((17,17),np.uint8)); m|=t; m[bande]=1; m[985:1072,36:606]=1
    mur=(Y<hy[None,:]-8)
    out=[]
    for zone in (mur,~mur):
        ok=(m==0)&zone; w=np.zeros((GY,GX)); c=np.zeros((GY,GX,3))
        for j in range(GY):
            for i in range(GX):
                k=ok[j*PAS:(j+1)*PAS,i*PAS:(i+1)*PAS]; s=k.sum()
                if s>60: w[j,i]=min(1,s/300); c[j,i]=np.median(o[j*PAS:(j+1)*PAS,i*PAS:(i+1)*PAS][k],0)
        out.append((w,c))
    return out
def comble(W,C,lt=2.0,ls=.03):
    # W [T,GY,GX], C [T,GY,GX,3] : surface lisse passant par les mesures (régularisation : courbure dans l'image, vitesse dans le temps)
    T=W.shape[0]; N=T*GY*GX; idx=np.arange(N).reshape(T,GY,GX); rows=[];cols=[];vals=[];r=0
    def d2(a,b,c,l):
        nonlocal r; n=a.size; R=np.arange(r,r+n); rows.extend([R,R,R]); cols.extend([a.ravel(),b.ravel(),c.ravel()]); vals.extend([np.full(n,l),np.full(n,-2*l),np.full(n,l)]); r+=n
    def d1(a,b,l):
        nonlocal r; n=a.size; R=np.arange(r,r+n); rows.extend([R,R]); cols.extend([a.ravel(),b.ravel()]); vals.extend([np.full(n,l),np.full(n,-l)]); r+=n
    d2(idx[:,:,:-2],idx[:,:,1:-1],idx[:,:,2:],ls**.5*3); d2(idx[:,:-2],idx[:,1:-1],idx[:,2:],ls**.5*3); d1(idx[:,:,:-1],idx[:,:,1:],.01); d1(idx[:,:-1],idx[:,1:],.01)
    if T>1: d1(idx[:-1],idx[1:],lt**.5*.4)
    L=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(r,N)).tocsr(); A=L.T@L+diags(W.ravel()); M=diags(1/A.diagonal()); S=np.zeros((N,3))
    from scipy.sparse.linalg import splu
    f=splu(A.tocsc(),permc_spec='COLAMD' if T<2 else 'MMD_AT_PLUS_A',options=dict(SymmetricMode=True),diag_pivot_thresh=0.0)
    for k in range(3): S[:,k]=f.solve(W.ravel()*C[...,k].ravel())
    return S.reshape(T,GY,GX,3)
if __name__=='__main__':
    a,b=int(sys.argv[2]),int(sys.argv[3]); F=[n for n in range(81,649,4) if a<=n<b]; F=F if len(F)<9 else sorted(set(F[::2]+[F[-1]])); D=[donnees(n) for n in F]
    mur=comble(np.array([d[0][0] for d in D]),np.array([d[0][1] for d in D])); sol=comble(np.array([d[1][0] for d in D]),np.array([d[1][1] for d in D]))
    np.savez('/tmp/fond-%s.npz'%sys.argv[1],F=F,mur=mur,sol=sol,wm=np.array([d[0][0] for d in D]),ws=np.array([d[1][0] for d in D])); print(sys.argv[1],F,'vu mur %.2f sol %.2f'%(np.mean([d[0][0].mean() for d in D]),np.mean([d[1][0].mean() for d in D])))
