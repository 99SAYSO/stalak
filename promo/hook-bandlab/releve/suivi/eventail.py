import sys; sys.path.insert(0,'/tmp'); from bord3 import *
from multiprocessing import Pool
S=.883; Wb,Hb=4.95,9.5; We,He=4.71,9.26
Pe,Ne=contour(We*S,He*S,.32*S); Po,No=contour((Wb+.1)*S,(Hb+.1)*S,.42*S)
FAN=[[-4.66,-1.49,.5,-.5],[-2.45,-.35,.25,-.25],[.06,0,-.035,0],[2.36,-.5,-.29,.3],[4.76,-1.5,-.52,.6]]; cx,cy=-.11,-1.33
def sc(I,p,devant,P=Pe,N=Ne):
    R=rot(*p[3:]); q=proj(P@R.T+p[:3]); nq=proj((P+N*.02)@R.T+p[:3])-q; nq/=np.linalg.norm(nq,axis=1)[:,None]+1e-9
    ok=(q[:,0]>3)&(q[:,0]<716)&(q[:,1]>3)&(q[:,1]<1276)&~((q[:,1]>1012)&(q[:,1]<1066)&(q[:,0]>42)&(q[:,0]<582))
    for d in devant: ok&=np.array([cv2.pointPolygonTest(d,(float(a),float(b)),False)<0 for a,b in q])
    return (float(I.force(q[ok],nq[ok]).mean()) if ok.sum()>25 else 0),ok,q
def poly(p): return cv2.convexHull(proj(Po@rot(*p[3:]).T+p[:3]).astype(np.float32))
def un(a):
    n,p0,devant,i,libre=a; I=Im(n,1.2,False); p0=np.array(p0,float); L=libre; ten=np.array([.5,.5,1.,.08,.2,.06])[L]
    def f(v): p=p0.copy(); p[L]=v; return -sc(I,p,devant)[0]+float((((v-p0[L])/ten)**2).sum())
    am=np.array([.18,.18,.4,.04,.1,.025])[L]; v0=p0[L]+(0 if i==0 else (np.random.RandomState(i).rand(len(L))*2-1)*am); r=minimize(f,v0,method='Nelder-Mead',options=dict(initial_simplex=v0+np.vstack([np.zeros(len(L)),np.diag(am*.6)]),maxiter=400,xatol=1e-3,fatol=.02)); p=p0.copy(); p[L]=r.x; return r.fun,p.tolist()
if __name__=='__main__':
    with Pool(4) as P:
        for n,ordre in((234,(4,3,2,1,0)),(222,(3,2,1)),(217,(2,1))):
            dev=[]
            for c in ordre:
                x,y,q,z=FAN[c]; p0=[cx+x,cy+y,z,-.32,0,q]; r=min(P.map(un,[(n,p0,dev,i,[0,1,2,3,5]) for i in range(12)])); p=np.array(r[1]); dev=dev+[poly(p)]; print(n,'carte',c,'x-cx,y-cy',np.round([p[0]-cx,p[1]-cy],3).tolist(),'z',round(p[2],2),'rx',round(p[3],3),'rz',round(p[5],3),'force',round(-r[0]),flush=True)
