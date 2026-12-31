import sys; sys.path.insert(0,'/tmp'); from bord3 import *
from scipy.optimize import least_squares
H=9.9; W=H*.525; R0=H*.082
def bord(p):
    # contour projeté : renvoie des fonctions bord gauche(y), bord droit(y), haut(x)
    P,N=contour(W,H,R0,400); q=proj(P@rot(*p[3:]).T+p[:3]); return q
def lig(q,axe,val,sens):
    a,b=(q[:,1],q[:,0]) if axe=='y' else (q[:,0],q[:,1]); cx=q.mean(0)[0 if axe=='y' else 1]; m=(b<cx) if sens<0 else (b>cx); i=np.argsort(np.abs(a[m]-val))[:2]; return float(b[m][i].mean())
M={209:(183.3,149.9,554,249,377.4,309,380.5),210:(176.5,145.2,549,242,377,302,379.9),211:(155.5,127.7,525,222,378.8,None,None),212:(112.2,90.7,469,183,384.6,243,386.9),213:(47.8,29.0,378,112,393.1,172,395.3),214:(None,None,260,60,404.4,120,405.6),215:(None,None,98,60,413.5,None,None)}
base=np.array([-.087,-1.394,3.051,-.174,-.048,-.065])
def pred(p,m):
    q=bord(p); return np.array([lig(q,'y',430,-1),lig(q,'y',940,-1),lig(q,'y',427,1),lig(q,'x',m[3],-1),lig(q,'x',m[5] if m[5] else m[3]+60,-1)])
ref=pred(base,M[209]); m9=np.array([M[209][0],M[209][1],M[209][2],M[209][4],M[209][6]]); off=m9-ref; print('décalage constant du modèle',np.round(off,1))
prev=np.array([0,0,0,0.]); out={209:base.tolist()}
for n in(210,211,212,213,214,215):
    m=M[n]; obs=[m[0],m[1],m[2],m[4],m[6]]
    g={214:(.4,.012),215:(.46,.05)}.get(n)
    def f(v):
        p=base.copy(); p[0]+=v[0]; p[2]+=v[1]; p[4]+=v[2]; p[5]+=v[3]; e=pred(p,m)+off; r=[(a-b)*(1 if b<600 else 1) for a,b in zip(e,obs) if b is not None]; r=np.array(r); t=(v-prev)/np.array([40,40,1.5,.5]); 
        if g: t=np.concatenate([t,[(v[2]-g[0])/.05*3,(v[3]-.065-g[1]*1)/.01*3]])
        return np.concatenate([r,t*.6])
    best=min((least_squares(f,prev+np.array([-.5*(n-209)**1.2*.5,-.3,s,.01]),diff_step=1e-3) for s in(.05,.2)),key=lambda q:q.cost); v=best.x; prev=v; p=base.copy(); p[0]+=v[0]; p[2]+=v[1]; p[4]+=v[2]; p[5]+=v[3]; out[n]=p.tolist(); print(n,'dx,dz,dry,drz',np.round(v,3).tolist(),'reste px',np.round(f(v)[:5],1).tolist())
