# solD3.py : textures moyennes du sol (A : 3 moments, J : 2 moments) dans le repère de l'image 76, puis recalage de chaque image sur elles
import sys; sys.path.insert(0,'/tmp'); from solB2 import *
import solB2
FA=list(range(81)); FJ=list(range(538,586)); TOUT=FA+FJ
G={'a0':range(0,13),'a1':range(26,54),'a2':range(64,81),'j0':range(538,551),'j1':range(560,586)}
CLE=[('a0',6),('a1',40),('a2',70)],[('j0',543),('j1',572)]
def poids(f):
    S=CLE[0] if f<200 else CLE[1]
    if f<=S[0][1]: return {S[0][0]:1.}
    for (n0,f0),(n1,f1) in zip(S,S[1:]):
        if f<=f1: w=(f-f0)/(f1-f0); return {n0:1-w,n1:w}
    return {S[-1][0]:1.}
X2,Y2=np.meshgrid(np.arange(-72,792.),np.arange(940,1480.)) # texture pleine, 1 px
def W2(p,X,Y):
    U,V=(X-XC)/E,(Y-YC)/E; a,b,c,d,e,f,g,h=p; w=1+g*U+h*V; return ((1+a)*U+b*V+c)/w*E+XC,(d*U+(1+e)*V+f)/w*E+YC
def texture(F,R):
    S=np.zeros(X2.shape+(3,),np.float32); N=np.zeros(X2.shape,np.float32)
    for f in F:
        if f not in R: continue
        i=img(f); m=masque(i).astype(np.float32); m=cv2.erode(m,np.ones((5,5),np.uint8)); x,y=W2(R[f],X2,Y2); w=(lire(m,x,y)>.99)*(x>0)*(x<719)*(y>Y0+3)*(y<1276); c=cv2.remap(i,x.astype(np.float32),(y-Y0).astype(np.float32),cv2.INTER_LINEAR); S+=c*w[...,None]; N+=w
    return S/np.maximum(N,1)[...,None],N
def bouche(T,N,seuil):  # remplit les trous en élargissant peu à peu
    m=(N>=seuil).astype(np.float32); out=T*m[...,None]; fait=m.copy(); 
    for s in (2,4,8,16,32,64):
        k=cv2.GaussianBlur(m,(0,0),s); c=cv2.GaussianBlur(T*m[...,None],(0,0),s)/np.maximum(k,1e-4)[...,None]; t=np.clip(k*8,0,1)*(1-fait); out+=c*t[...,None]; fait+=t
    return out/np.maximum(fait,1e-3)[...,None]
def un(a):
    f,p,Ts=a; L,m=PREP[f]; w=poids(f); T=sum(Ts[n][0]*v for n,v in w.items()); M=np.min([Ts[n][1] for n in w],0); return f,cale(L,m,T,M,p,libre=6)
if __name__=='__main__':
    with Pool(4) as P: PREP=dict(zip(TOUT,P.map(prep,TOUT)))
    solB2.PREP=PREP
    R0={int(k):np.array(v[0]) for k,v in json.load(open('/tmp/solA6.json')).items()}
    def compl(R):
        o={}
        for F in (FA,FJ):
            k=[f for f in F if f in R]; A=np.array([R[f] for f in k])
            for f in F: o[f]=np.array([np.interp(f,k,A[:,q]) for q in range(8)])
        return o
    R=compl(R0)
    for tour in range(4):
        TX={n:texture(F,R) for n,F in G.items()}; Ts={}
        for n,(T,N) in TX.items():
            t=lum(bouche(T,N,3)); t=cv2.GaussianBlur(t,(0,0),2.); Ts[n]=(cv2.remap(t,(xs+72).astype(np.float32),(ys-940).astype(np.float32),cv2.INTER_LINEAR),(cv2.remap(N,(xs+72).astype(np.float32),(ys-940).astype(np.float32),cv2.INTER_NEAREST)>=3).astype(np.float32))
        with Pool(4) as P: r=P.map(un,[(f,R[f],Ts) for f in TOUT])
        R={f:v[0] for f,v in r}; ec={f:v[1] for f,v in r}; print(tour,'ecart moyen %.2f max %.2f'%(np.mean(list(ec.values())),max(ec.values())),{f:round(ec[f],1) for f in (0,6,12,20,30,40,54,56,58,60,62,64,70,80,538,545,552,560,572,585)})
    json.dump({str(f):R[f].tolist() for f in R},open('/tmp/solR.json','w')); np.savez('/tmp/solT.npz',**{n:np.dstack([bouche(T,N,3),N]) for n,(T,N) in TX.items()})
    for f in TOUT[::3]: print(f,np.round(R[f][:6]*360,1).tolist(),'%.1f'%ec[f])
