# fonds mesurés, version 2 : un relevé par morceau de plan, moments rapides image par image ; le jaune, le rouge et les reflets de l'original sont masqués
import cv2,numpy as np,json,sys,os
sys.path.insert(0,'/tmp')
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import splu
GX,GY,PAS=36,64,20
HOR=json.load(open('/tmp/horizons.json'))
SEG={'B':range(81,163,8),'D':range(237,283,8),'E':range(285,345,8),'F1':[345,349,353,361,369,373,377],'F2':[376,377,378,379,380,381,382,383,384,385,386,387],'F3':[386,387,388,389,390,391,393,397],'G':range(401,426,6),'G2':range(429,453,5),'H1':[457,461,465,469,473,475],'H2':[476,477,479,481,485,489,493],'I':range(497,538,7),'K1':[587,588,589,590,591,592,593,594,595],'K2':[594,595,596,597,598,600,602,605,609],'K3':range(605,649,8)}
PRE={'D':'c5050a','F1':'3e08c6','F2':'3e08c6','F3':'3e08c6','G2':'3e08c6','H2':'3e08c6','I':'3e08c6','K1':'4007c6','K2':'3e08c6','K3':'3e08c6'}
def horizon(n,x): a,b=(1300,1300) if 235<=n<283 else HOR[str(n)]; return a+(b-a)*x/720 # calendrier rouge : mur et sol d'une seule couleur, sans ligne
def donnees(n,seg):
    o=cv2.imread('/tmp/rh/%04d.png'%n); q=n
    if not os.path.exists('/tmp/mq/plein/%04d.jpg'%q): q=min((int(f[:4]) for f in os.listdir('/tmp/mq/plein') if os.path.exists('/tmp/mq/vide/'+f)),key=lambda v:abs(v-n))
    p=cv2.imread('/tmp/mq/plein/%04d.jpg'%q).astype(int); v=cv2.imread('/tmp/mq/vide/%04d.jpg'%q).astype(int)
    e=np.abs(p-v).max(2); m=(e>7).astype(np.uint8); hb=int(horizon(n,360)/2)+4; m[hb:]=(e[hb:]>3); m=cv2.dilate(m,np.ones((3,3),np.uint8)); m=cv2.resize(m,(720,1280),interpolation=cv2.INTER_NEAREST); m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    f=cv2.GaussianBlur(o.astype(np.float32),(0,0),1.5); g=np.max([np.hypot(cv2.Sobel(f[:,:,c],cv2.CV_32F,1,0),cv2.Sobel(f[:,:,c],cv2.CV_32F,0,1)) for c in range(3)],0)/4
    vif=seg in('F2','K1') or 594<=n<=600; B,G,R=f[:,:,0],f[:,:,1],f[:,:,2]
    t=(g>(14 if seg=='K1' else 6)).astype(np.uint8); t|=(f.min(2)>(205 if seg=='K1' else 175 if vif else 100 if n<345 else 118)).astype(np.uint8)
    if n>=345 and seg!='G': t|=((R>B+8)|((G>R+12)&(G>60))).astype(np.uint8)
    if seg=='D': t[1000:]|=((R<188)|(np.minimum(G,B)>24)).astype(np.uint8)[1000:]
    hx=np.arange(720); hy=horizon(n,hx); Y=np.arange(1280)[:,None]; bande=np.abs(Y-hy[None,:])<9; t[bande]=0; t=cv2.dilate(t,np.ones((17,17),np.uint8)); m|=t; m[bande]=1; m[985:1072,36:606]=1
    # la zone des titres : un rectangle entier (les bords des lettres et leur ombre fuient sinon)
    if seg in('H1','H2'): m[95:250,30:645]=1
    mur=(Y<hy[None,:]-8); out=[]
    for zone in (mur,~mur):
        ok=(m==0)&zone; w=np.zeros((GY,GX)); c=np.zeros((GY,GX,3))
        for j in range(GY):
            for i in range(GX):
                k=ok[j*PAS:(j+1)*PAS,i*PAS:(i+1)*PAS]; s=k.sum()
                if s>60: w[j,i]=min(1,s/300); c[j,i]=np.median(o[j*PAS:(j+1)*PAS,i*PAS:(i+1)*PAS][k],0)
        out.append((w,c))
    return out
def comble(F,W,C,lt,pre=None,ls=.03):
    T=W.shape[0]; N=T*GY*GX; idx=np.arange(N).reshape(T,GY,GX); rows=[];cols=[];vals=[];r=0
    def d2(a,b,c,l):
        nonlocal r; n=a.size; R=np.arange(r,r+n); rows.extend([R]*3); cols.extend([a.ravel(),b.ravel(),c.ravel()]); vals.extend([np.full(n,l),np.full(n,-2*l),np.full(n,l)]); r+=n
    def d1(a,b,l):
        nonlocal r; n=a.size; R=np.arange(r,r+n); rows.extend([R]*2); cols.extend([a.ravel(),b.ravel()]); vals.extend([np.full(n,l),np.full(n,-l)]); r+=n
    d2(idx[:,:,:-2],idx[:,:,1:-1],idx[:,:,2:],ls**.5*3); d2(idx[:,:-2],idx[:,1:-1],idx[:,2:],ls**.5*3); d1(idx[:,:,:-1],idx[:,:,1:],.01); d1(idx[:,:-1],idx[:,1:],.01)
    for i in range(T-1): d1(idx[i:i+1],idx[i+1:i+2],lt)
    L=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(r,N)).tocsr(); w0=.004 if pre is not None else 0; A=L.T@L+diags(W.ravel()+w0); S=np.zeros((N,3)); f=splu(A.tocsc(),permc_spec='MMD_AT_PLUS_A',options=dict(SymmetricMode=True),diag_pivot_thresh=0.0)
    for k in range(3): S[:,k]=f.solve(W.ravel()*C[...,k].ravel()+w0*(pre[k] if pre is not None else 0))
    return S.reshape(T,GY,GX,3)
if __name__=='__main__':
    for s in sys.argv[1:]:
        F=list(SEG[s]); D=[donnees(n,s) for n in F]; lt=.08 if s in('F2','F3','K1','K2') else .35; pre=[int(PRE[s][i:i+2],16) for i in(4,2,0)] if s in PRE else None
        mur=comble(F,np.array([d[0][0] for d in D]),np.array([d[0][1] for d in D]),lt,pre if s=='D' else None); sol=comble(F,np.array([d[1][0] for d in D]),np.array([d[1][1] for d in D]),lt,pre)
        np.savez('/tmp/fd/%s.npz'%s,F=F,mur=mur,sol=sol,wm=np.array([d[0][0] for d in D]),ws=np.array([d[1][0] for d in D])); print(s,F,'vu mur %.2f sol %.2f'%(np.mean([d[0][0].mean() for d in D]),np.mean([d[1][0].mean() for d in D])),flush=True)
