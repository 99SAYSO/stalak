# ajuste ensemble plusieurs morceaux (le premier est devant), image par image, à partir des poses actuelles de eclats.json
import sys,json,cv2,numpy as np
sys.path.insert(0,'/tmp')
import fit19 as F
from fit19 import *
from scipy.optimize import minimize
ns=[int(v) for v in sys.argv[1].split(',')]; box=[int(v) for v in sys.argv[2].split(',')]; fs=[int(v) for v in sys.argv[3].split(',')]; libres=[int(v) for v in sys.argv[4].split(',')]; nom=sys.argv[5]; init=json.loads(sys.argv[6]) if len(sys.argv)>6 else {}
K=2
def doux(f,Q):
    i=0;N=len(Q)
    while i<N-2 and f>Q[i+1][0]: i+=1
    a,b=Q[i],Q[i+1];h=b[0]-a[0];u=min(1,max(0,(f-a[0])/h)); return [v+(w-v)*u for v,w in zip(a[1:],b[1:])]
def Rxyz(rx,ry,rz):
    X=np.array([[1,0,0],[0,np.cos(rx),-np.sin(rx)],[0,np.sin(rx),np.cos(rx)]]);Y=np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]]);Z=np.array([[np.cos(rz),-np.sin(rz),0],[np.sin(rz),np.cos(rz),0],[0,0,1]]); return X@Y@Z
def cible(f):
    i=cv2.imread('/tmp/rh/%04d.png'%f)[box[1]:box[3],box[0]:box[2]]; i=cv2.resize(i,None,fx=K,fy=K,interpolation=cv2.INTER_LINEAR).astype(int); b,g,r=i[...,0],i[...,1],i[...,2]; c=np.zeros(b.shape,np.uint8)
    rouge=(r>95)&(b<60)&(g<75); c[rouge&(r<=172)]=2; c[rouge&(r>172)]=3; c[rouge&(r>205)&(g>24)]=1; c[(r>185)&(g>60)&(g<175)&(b<165)&(r-g>45)]=1; c[(r>200)&(g>180)&(b>180)&(b<238)]=4
    peigne=(r>75)&(b<150)&(g<75)&(r>b+10); m=((c>0)|peigne).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); nb,l,st,_=cv2.connectedComponentsWithStats(m); j=1+np.argmax(st[1:,4]); G=l==j; c=np.where((c==0)&G,9,c); return np.where(G,c,0)
def tout(P):
    im=np.zeros(((box[3]-box[1])*K,(box[2]-box[0])*K),np.uint8)
    for n in reversed(ns): q=P[n]; a=peint(n,q[0],q[1],q[2],q[3],box); im=np.where(a>0,a,im)
    return im
def cout(c,P): im=tout(P); a=im>0; b=c>0; i=a&b&(c!=9); cc=np.where(c==4,1,c); return ((a!=b).sum()+.6*((im!=cc)&i).sum())/max(1,b.sum())
EC=F.EC; P={}
for n in ns:
    if str(n) in init: x,y,rx,ry,rz,e=init[str(n)]; P[n]=[x,y,Rzyx(rx,ry,rz),e]
    else:
        o=EC['m'][n]; q=doux(fs[0],o['k']); z=o['k'][-1]; ordre=o.get('ordre') or ('XYZ' if abs(z[3])>abs(z[4]) else 'ZYX'); P[n]=[q[0],q[1],(Rxyz if ordre=='XYZ' else Rzyx)(*q[2:5]),q[5] if len(q)>5 else 1]
S={n:[] for n in ns}; L=[]
for f in fs:
    c=cible(f)
    for tour in range(2):
        for n in libres:
            x,y,R,e=P[n]
            def ob(q): Q=dict(P); Q[n]=[q[0],q[1],Rv(q[2:5])@R,e*(1+q[5])]; return cout(c,Q)+.4*max(0,abs(e*(1+q[5])-1)-.12)
            best=None; p0=np.array([x,y,0,0,0,0.])
            for es in range(2):
                pas=np.array([6,6,.2,.2,.2,.03])*(1 if es==0 else -.7); T=[p0]+[p0+pas*np.eye(6)[j] for j in range(6)]; r=minimize(ob,p0,method='Nelder-Mead',options=dict(initial_simplex=np.array(T),maxiter=330,xatol=1e-3,fatol=1e-5)); 
                if best is None or r.fun<best.fun: best=r
                p0=best.x
            q=best.x; P[n]=[q[0],q[1],Rv(q[2:5])@R,e*(1+q[5])]
    for n in libres: S[n].append([f,round(float(P[n][0]),1),round(float(P[n][1]),1)]+[round(float(a),3) for a in eul(P[n][2])]+[round(float(P[n][3]),3)])
    print(f,'reste %.3f'%cout(c,P),{n:S[n][-1][1:] for n in libres},flush=True)
    A=np.array([[30,0,0],[0,160,255],[0,0,120],[0,0,210],[255,255,255]]+[[60,60,60]]*5,np.uint8); L.append(np.vstack([A[c],A[tout(P)]]))
cv2.imwrite('/tmp/v/fn%s.jpg'%nom,np.hstack(L)[::2,::2]); json.dump(S,open('/tmp/fn%s.json'%nom,'w'))
