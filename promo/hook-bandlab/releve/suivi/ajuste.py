# pose d'un téléphone image par image, d'après les bords de son écran (rectangle SW x SH au plan z). Bord cherché : du sombre (dedans) au clair (dehors), ou un trait clair.
import sys,json; sys.path.insert(0,'/tmp'); from telu import *
from scipy.optimize import least_squares
def rot(rx,ry,rz):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz); return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def px(m,P): # m : centre de l'ÉCRAN (x,y,z), angles ; P [N,2] dans le plan de l'écran
    P=np.asarray(P,float); W=np.c_[P,np.zeros(len(P))]@rot(*m[3:]).T+m[:3]; s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
def points(SW,SH,R,n=(26,14)): # points du bord droit et leur normale vers dehors
    L=[]
    for v in np.linspace(-SH/2+R*1.15,SH/2-R*1.15,n[0]): L+= [((-SW/2,v),(-1,0)),((SW/2,v),(1,0))]
    for u in np.linspace(-SW/2+R*1.15,SW/2-R*1.15,n[1]): L+= [((u,SH/2),(0,1)),((u,-SH/2),(0,-1))]
    return np.array([a for a,_ in L]),np.array([b for _,b in L],float)
def cherche(g,m,P,N,port,mode,pas=.25): # pour chaque point : position du bord le long de sa normale, en px image
    A=px(m,P); B=px(m,P+N*.05); t=B-A; t/=np.linalg.norm(t,axis=1,keepdims=True); d=np.arange(-port-1.5,port+1.51,pas); X=A[:,None]+t[:,None]*d[None,:,None]
    V=cv2.remap(g,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(float)
    k=int(round(1/pas)); 
    if mode=='marche': G=np.zeros_like(V); G[:,k:-k]=V[:,2*k:]-V[:,:-2*k] # différence sur 2 px
    else: q=int(round(1.75/pas)); G=np.zeros_like(V); G[:,q:-q]=V[:,q:-q]-np.maximum(V[:,2*q:],V[:,:-2*q]) # trait clair : plus clair que des deux côtés
    c=int(round(1.5/pas)); G=G[:,c:-c]; d=d[c:-c]; i=G.argmax(1); f=G[np.arange(len(G)),i]; j=np.clip(i,1,len(d)-2); a,b,e=G[np.arange(len(G)),j-1],G[np.arange(len(G)),j],G[np.arange(len(G)),j+1]; den=a-2*b+e; off=np.where(np.abs(den)>1e-6,.5*(a-e)/np.where(den==0,1,den),0)
    ok=(i>0)&(i<len(d)-1); return A+t*(d[j]+np.clip(off,-1,1)*pas)[:,None],t,f,ok
def ajuste(g,m0,dim,mode='marche',ports=(14,7,4,3),seuil=25,masque=None,rappel=None,poids=(.6,.6,.3,8,8,8)):
    P,N=points(*dim); m=np.array(m0,float); fin=None
    for port in ports:
        S,t,f,ok=cherche(g,m,P,N,port,mode); ok=ok&(f>seuil)
        if masque is not None: ok&=~masque(S)
        if ok.sum()<12: return m,np.nan,0
        def r(q):
            e=((px(q,P[ok])-S[ok])*t[ok]).sum(1); L=[e]
            if rappel is not None: L.append((q-rappel)*poids*np.sqrt(ok.sum())*.05)
            return np.concatenate(L)
        s=least_squares(r,m,loss='soft_l1',f_scale=.8); m=s.x; e=((px(m,P[ok])-S[ok])*t[ok]).sum(1); fin=(np.median(np.abs(e)),int((np.abs(e)<1.2).sum()),int(ok.sum()))
    return m,fin[0],fin[1]
def depuis(n,f): # pose de l'écran depuis la matrice exportée
    M=np.array(T[n][str(f)]).reshape(4,4).T; R=M[:3,:3]; s=np.linalg.norm(R[:,0]); R=R/s; c=M[:3,:3]@[0,0,DIM[n][2]]+M[:3,3]; ry=np.arcsin(np.clip(R[0,2],-1,1)); rx=np.arctan2(-R[1,2],R[2,2]); rz=np.arctan2(-R[0,1],R[0,0]); return np.array([*c,rx,ry,rz])
