# pose d'un morceau (prisme) relevée sur l'original, image par image : classes face / côté / dos
import sys,json,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
EC=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/eclats.json')); D=27.88; Z0=3.5
def Rv(v):
    a=np.linalg.norm(v); 
    if a<1e-9: return np.eye(3)
    k=v/a; K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def Rzyx(rx,ry,rz):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz); return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def eul(R): ry=-np.arcsin(np.clip(R[2,0],-1,1)); return np.array([np.arctan2(R[2,1],R[2,2]),ry,np.arctan2(R[1,0],R[0,0])])
def peint(n,x,y,R,e,box,k=2):
    o=EC['m'][n]; P=np.array(o['p'],float)-o['c']; P=np.stack([P[:,0],-P[:,1]],1); H=.29/.015; x0,y0,x1,y1=box; im=np.zeros(((y1-y0)*k,(x1-x0)*k),np.uint8)
    def proj(Q): w=Q@R.T*e; s=1/(1-w[:,2]*.015/(D-Z0)); return np.stack([360+(x-360+w[:,0])*s-x0,640+(y-640-w[:,1])*s-y0],1)  # vraie perspective, point de fuite au milieu de l'écran
    A=np.c_[P,np.full(len(P),H)]; B=np.c_[P,np.full(len(P),-H)]; a,b=proj(A),proj(B)
    def aire(q): u,v=q[:,0],q[:,1]; return .5*np.sum(u*np.roll(v,-1)-np.roll(u,-1)*v)
    s0=np.sign(aire(np.stack([P[:,0],-P[:,1]],1))); L=[]
    for i in range(len(P)):
        j=(i+1)%len(P); q=np.stack([a[i],b[i],b[j],a[j]]); 
        if aire(q)*s0>0: L.append((2,q))
    if aire(a)*s0>0: L.append((1,a))
    if aire(b)*s0<0: L.append((3,b))
    for c,q in L: cv2.fillPoly(im,[np.round(q*k*16).astype(np.int32)],c,shift=4)
    return im
def classes(f,box,k=2):
    x0,y0,x1,y1=box; i=cv2.imread('/tmp/rh/%04d.png'%f)[y0:y1,x0:x1]; i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_LINEAR).astype(int); b,g,r=i[...,0],i[...,1],i[...,2]; c=np.zeros(b.shape,np.uint8); rouge=(r>95)&(b<60)&(g<75); c[rouge&(r<=172)]=2; c[rouge&(r>172)]=3; c[rouge&(r>205)&(g>24)]=1; c[(r>190)&(g>170)&(b>170)]=4; return c
if __name__=='__main__':
    n=int(sys.argv[1]); box=[int(v) for v in sys.argv[2].split(',')]; F=[int(v) for v in sys.argv[3].split(',')]; L=[]
    for f in F: c=classes(f,box); L.append(np.stack([(c==4)*255+(c==0)*30,(c==1)*160+(c==4)*255,(c==1)*255+(c==2)*120+(c==3)*210+(c==4)*255],-1).clip(0,255).astype(np.uint8))
    cv2.imwrite('/tmp/v/cl%d.png'%n,np.hstack(L))
