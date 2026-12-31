# déroule le tour d'un téléphone : deroule.py nom SW SH R offset prof sortie images... ; en haut l'anneau de face (de -.1 à offset+.1), dessous le flanc (0 à prof+.1)
import sys; sys.path.insert(0,'/tmp'); from telu import *
def tour(W,H,R,nd=60,nc=14,nh=30): # points et normales du contour, en partant du bas du côté droit, dans le sens inverse des aiguilles
    P,N=[],[]; a,b=W/2,H/2
    for v in np.linspace(-b+R,b-R,nd): P.append((a,v)); N.append((1,0))
    for t in np.linspace(0,90,nc): c,s=np.cos(np.radians(t)),np.sin(np.radians(t)); P.append((a-R+R*c,b-R+R*s)); N.append((c,s))
    for u in np.linspace(a-R,-a+R,nh): P.append((u,b)); N.append((0,1))
    for t in np.linspace(90,180,nc): c,s=np.cos(np.radians(t)),np.sin(np.radians(t)); P.append((-a+R+R*c,b-R+R*s)); N.append((c,s))
    for v in np.linspace(b-R,-b+R,nd): P.append((-a,v)); N.append((-1,0))
    for t in np.linspace(180,270,nc): c,s=np.cos(np.radians(t)),np.sin(np.radians(t)); P.append((-a+R+R*c,-b+R+R*s)); N.append((c,s))
    for u in np.linspace(-a+R,a-R,nh): P.append((u,-b)); N.append((0,-1))
    for t in np.linspace(270,360,nc): c,s=np.cos(np.radians(t)),np.sin(np.radians(t)); P.append((a-R+R*c,-b+R+R*s)); N.append((c,s))
    return np.array(P),np.array(N)
def lire(im,X): return cv2.remap(im,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def deroule(n,f,W,H,R,z,off,prof,pas=.02,marge=.1):
    P,N=tour(W,H,R); im=orig(f); t=np.arange(-marge,off+marge+1e-6,pas); A=P[None]+N[None]*t[:,None,None]; a=lire(im,proj(n,f,np.concatenate([A,np.full((*A.shape[:2],1),z)],-1)))
    d=np.arange(0,prof+marge+1e-6,pas); B=P+N*off; Q=np.concatenate([np.repeat(B[None],len(d),0),(z-d)[:,None,None]*np.ones((1,len(B),1))],-1); b=lire(im,proj(n,f,Q))
    M=np.array(T[n][str(f)]).reshape(4,4).T; W3=Q@M[:3,:3].T+M[:3,3]; nw=np.c_[N,np.zeros(len(N))]@M[:3,:3].T; vue=((np.array([0,0,D])-W3)*nw[None]).sum(-1)>0; b[~vue]=(0,90,0)
    return a,b
if __name__=='__main__':
    n=sys.argv[1]; W,H,R,off,prof=[float(v) for v in sys.argv[2:7]]; L=[]
    for f in [int(v) for v in sys.argv[8:]]:
        a,b=deroule(n,f,W,H,R,DIM[n][2],off,prof); q=np.vstack([a,np.full((1,a.shape[1],3),255,np.uint8),b]); q=cv2.resize(q,None,fx=8,fy=8,interpolation=cv2.INTER_NEAREST); cv2.putText(q,str(f),(6,22),0,.7,(0,255,255),2)
        for i in range(0,a.shape[0],5): cv2.line(q,(0,i*8),(10,i*8),(0,255,255),1)
        for i in range(0,b.shape[0],5): cv2.line(q,(0,(a.shape[0]+1+i)*8),(10,(a.shape[0]+1+i)*8),(0,255,255),1)
        L+=[q,np.full((6,q.shape[1],3),255,np.uint8)]
    cv2.imwrite(sys.argv[7],np.vstack(L),[1,92]); print(np.vstack(L).shape)
