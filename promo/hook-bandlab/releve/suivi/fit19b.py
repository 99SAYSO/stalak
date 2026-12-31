import sys,json,cv2,numpy as np
sys.path.insert(0,'/tmp')
from fit19 import *
from scipy.optimize import minimize
n=int(sys.argv[1]); box=[int(v) for v in sys.argv[2].split(',')]; fs=[int(v) for v in sys.argv[3].split(',')]; init=[float(v) for v in sys.argv[4].split(',')]  # x,y,rx,ry,rz,e
libre=len(sys.argv)>5 and sys.argv[5]=='e'
def cible(f):
    c=classes(f,box); i=cv2.imread('/tmp/rh/%04d.png'%f)[box[1]:box[3],box[0]:box[2]]; i=cv2.resize(i,None,fx=2,fy=2).astype(int); peigne=(i[...,2]>75)&(i[...,0]<150)&(i[...,1]<75); m=((c>0)|peigne).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); nb,l,st,_=cv2.connectedComponentsWithStats(m); i=1+np.argmax(st[1:,4]); g=l==i; c=np.where(c==0,np.where(g,9,0),c); return np.where(g,c,0)
W=np.array([0,1,2,3])
def cout(c,p,R0,e0):
    im=peint(n,p[0],p[1],Rv(p[2:5])@R0,p[5] if libre else e0,box); a=im>0; b=c>0; d=(a!=b).sum(); i=a&b&(c!=9); cc=np.where(c==4,1,c); return (d+.6*((im!=cc)&i).sum())/max(1,b.sum())
def ajuste(c,p0,R0,e0,pas):
    best=None
    for essai in range(3):
        S=[p0]; 
        for j in range(6 if libre else 5): q=p0.copy(); q[j]+=pas[j]*(1 if essai%2==0 else -1)*(1+essai*.6); S.append(q)
        if not libre: f=lambda q: cout(c,np.r_[q,e0],R0,e0); r=minimize(f,p0[:5],method='Nelder-Mead',options=dict(initial_simplex=np.array(S)[:,:5],maxiter=500,xatol=1e-3,fatol=1e-5)); r.x=np.r_[r.x,e0]
        else: r=minimize(lambda q: cout(c,q,R0,e0),p0,method='Nelder-Mead',options=dict(initial_simplex=np.array(S),maxiter=600,xatol=1e-3,fatol=1e-5))
        if best is None or r.fun<best.fun: best=r
        p0=best.x
    return best
x,y,rx,ry,rz,e=init; R=Rzyx(rx,ry,rz); L=[]; sortie=[]
for f in fs:
    c=cible(f); r=ajuste(c,np.array([x,y,0,0,0,e]),R,e,[6,6,.18,.18,.18,.05]); x,y=r.x[:2]; R=Rv(r.x[2:5])@R; e=r.x[5]; ang=eul(R); sortie.append([f,round(x,1),round(y,1)]+[round(float(a),3) for a in ang]+[round(float(e),3)]); print(sortie[-1],'reste %.3f'%r.fun,flush=True)
    im=peint(n,x,y,R,e,box); P=np.array([[30,0,0],[0,160,255],[0,0,120],[0,0,210]],np.uint8)[im]; T=np.array([[30,0,0],[0,160,255],[0,0,120],[0,0,210],[255,255,255]]+[[60,60,60]]*5,np.uint8)[c]; L.append(np.vstack([T,P]))
cv2.imwrite('/tmp/v/fit%d.png'%n,np.hstack(L)); json.dump(sortie,open('/tmp/fit%d%s.json'%(n,sys.argv[6] if len(sys.argv)>6 else ''),'w'))
