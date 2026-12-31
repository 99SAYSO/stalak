import sys; sys.path.insert(0,'/tmp'); from bord3 import *
from multiprocessing import Pool
H=9.9; P0,N0=contour(H*.525,H,H*.082); T=MV['telC']
CARTES={209:[(345,430),(719,430),(719,1279),(262,1279)],210:[(345,430),(719,430),(719,1279),(262,1279)],211:[(335,430),(719,430),(719,1279),(255,1279)],212:[(325,430),(719,430),(719,1279),(250,1279)],213:[(195,428),(719,428),(719,1279),(225,1279)],214:[(148,425),(719,425),(719,1279),(185,1279)],215:[(105,425),(719,425),(719,1279),(145,1279)]}
def sc(I,p,n):
    c=np.array(CARTES[n],np.float32); R=rot(*p[3:]); X=P0@R.T+p[:3]; q=proj(X); nq=proj(X+N0@R.T*.02)-q; nq/=np.linalg.norm(nq,axis=1)[:,None]+1e-9
    ok=(q[:,0]>3)&(q[:,0]<716)&(q[:,1]>3)&(q[:,1]<1276)&~((q[:,1]>1012)&(q[:,1]<1066)&(q[:,0]>42)&(q[:,0]<582)); ok&=np.array([cv2.pointPolygonTest(c,(float(a),float(b)),False)<0 for a,b in q])
    if ok.sum()<20: return 0
    # le téléphone est sombre, le fond clair : on ne compte que les bords dans ce sens (vers l'extérieur = plus clair)
    z=[q[ok][:,1],q[ok][:,0]]; g=np.mean([map_coordinates(I.gx[k],z,order=1)*nq[ok][:,0]+map_coordinates(I.gy[k],z,order=1)*nq[ok][:,1] for k in range(3)],0); return float(np.clip(g,-60,220).mean())*min(1,ok.sum()/60)
def un(a):
    n,p0,ten,i=a; I=Im(n,2.2,False); p0=np.array(p0,float); L=[0,1,2,4,5]; ten=np.array(ten)
    def f(v): p=p0.copy(); p[L]=v; return -sc(I,p,n)+float((((v-p0[L])/ten)**2).sum())
    v0=p0[L]+(0 if i==0 else (np.random.RandomState(i).rand(5)*2-1)*np.array([.5,.15,.8,.15,.03])); r=minimize(f,v0,method='Nelder-Mead',options=dict(initial_simplex=v0+np.vstack([np.zeros(5),np.diag([.2,.08,.4,.08,.02])]),maxiter=500,xatol=1e-3,fatol=.02)); p=p0.copy(); p[L]=r.x; return r.fun,p.tolist()
if __name__=='__main__':
    m=np.array(T['v'][209-T['a']]); m[0]-=.07; guess={209:0,210:-.07,211:-.42,212:-1.1,213:-2.35,214:-3.9,215:-6.2}
    with Pool(4) as P:
        z=m[2]; prev=m.copy()
        for n in(209,210,211,212,213,214,215):
            p0=prev.copy(); p0[0]=m[0]+guess[n]*1.0; r=min(P.map(un,[(n,p0,[.8,.3,2.5,.2,.05],i) for i in range(8)])); prev=np.array(r[1]); print(n,np.round(r[1],3).tolist(),'force',round(-r[0],1),flush=True)
