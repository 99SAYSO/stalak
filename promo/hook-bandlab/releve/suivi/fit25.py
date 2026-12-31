import sys,json; sys.path.insert(0,'/tmp')
from fitw import *
S14={int(r[0]):r for k in ('R3','R5','R6') for r in json.load(open('/tmp/fw%s.json'%k))['14'] if not (k=='R5' and r[0]!=596)}
ks=sorted(S14); print(ks)
from scipy.spatial.transform import Rotation as Ro, Slerp
sl=Slerp(ks,Ro.from_matrix([Rzyx(*S14[k][3:6]) for k in ks]))
def P14(f): return [np.interp(f,ks,[S14[k][1] for k in ks]),np.interp(f,ks,[S14[k][2] for k in ks]),sl(f).as_matrix(),np.interp(f,ks,[S14[k][6] for k in ks])]
json.dump([[f]+[float(v) for v in P14(f)[:2]]+[float(v) for v in eul(P14(f)[2])]+[float(P14(f)[3])] for f in range(592,649)],open('/tmp/p14.json','w'))
box=[600,860,720,1200]; out=[]; L=[]; P={25:[712,955,Rzyx(-1.62,-.25,.55),.9]}
def tout(P):
    im=np.zeros(((box[3]-box[1])*K,(box[2]-box[0])*K),np.uint8)
    for n in (14,25): q=P[n]; a=peintW(n,q[0],q[1],q[2],q[3],box); im=np.where(a>0,a,im)
    return im
for f in (606,603,600,598,597,'r',609,612,616,620,625,630):
    if f=='r': P={25:sauve}; continue
    P[14]=P14(f); c=cible(f,box,(705,1000 if f>600 else 960)); x,y,R,e=P[25]; best=None
    g=cv2.imread('/tmp/rh/%04d.png'%f)[box[1]:box[3],box[0]:box[2]]; g=cv2.resize(g,None,fx=K,fy=K).astype(int); trait=(g[...,2]>185)&(g[...,1]>45)&(g[...,0]<150)&(g[...,1]<190)&(c>0); c=np.where(trait,1,c)
    def ob(q):
        Q=dict(P); Q[25]=[q[0],q[1],Rv(q[2:5])@R,.9]; im=tout(Q); a=im>0; b=c>0; i=a&b&(c!=9); return ((a!=b).sum()+.7*((im!=c)&i).sum())/b.sum()
    for essai in range(10 if f==606 else 3):
        rng=np.random.default_rng(essai); p0=np.r_[x+rng.normal()*8*(essai>0),y+rng.normal()*8*(essai>0),rng.normal(size=3)*(.35 if f==606 else .15)*(essai>0)]; pas=np.array([5,5,.15,.15,.15]); r=minimize(ob,p0,method='Nelder-Mead',options=dict(initial_simplex=np.array([p0]+[p0+pas*np.eye(5)[j] for j in range(5)]),maxiter=350,xatol=1e-3,fatol=1e-5))
        if best is None or r.fun<best.fun: best=r
    q=best.x; P[25]=[q[0],q[1],Rv(q[2:5])@R,.9]; out.append([f,round(float(q[0]),1),round(float(q[1]),1)]+[round(float(a),3) for a in eul(P[25][2])]+[.9]); print(out[-1],'%.3f'%best.fun,flush=True); L.append((f,np.vstack([PAL[c],PAL[tout(P)]])))
    if f==606: sauve=P[25]
L.sort(key=lambda t:t[0]); cv2.imwrite('/tmp/v/f25.jpg',np.hstack([l for _,l in L])[::2,::2]); json.dump(sorted(out),open('/tmp/f25.json','w'))
