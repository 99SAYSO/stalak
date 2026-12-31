# cherche l'orientation d'un morceau à une image donnée, les autres étant fixés : essais tirés autour d'une pose de départ
import sys,json; sys.path.insert(0,'/tmp')
from fitw import *
from scipy.spatial.transform import Rotation as Ro
def cherche(ns,cible_n,f,box,P,N=1500,ang=1.2,garde=6,graine=0):
    c=cible(f,box,(P[ns[0]][0],P[ns[0]][1])); fixes=np.zeros(c.shape,np.uint8); devant=True
    lot=[]; rng=np.random.default_rng(graine); x,y,R0,e=P[cible_n]
    def tout(p):
        im=np.zeros(c.shape,np.uint8)
        for n in reversed(ns): q=p if n==cible_n else P[n]; a=peintW(n,q[0],q[1],q[2],q[3],box); im=np.where(a>0,a,im)
        return im
    def cout(p): im=tout(p); a=im>0; b=c>0; i=a&b&(c!=9); return ((a!=b).sum()+.7*((im!=c)&i).sum())/max(1,b.sum())
    for k in range(N):
        v=rng.normal(size=3); v=v/np.linalg.norm(v)*ang*rng.random()**.5; R=Rv(v)@R0; p=[x+rng.normal()*7,y+rng.normal()*7,R,e]; lot.append((cout(p),k,p))
    lot.sort(key=lambda t:t[0]); out=[]
    for s,_,p in lot[:garde]:
        def ob(q): return cout([q[0],q[1],Rv(q[2:5])@p[2],p[3]*(1+q[5])])+.4*max(0,abs(p[3]*(1+q[5])-1)-.1)
        p0=np.array([p[0],p[1],0,0,0,0.]); pas=np.array([6,6,.15,.15,.15,.03]); r=minimize(ob,p0,method='Nelder-Mead',options=dict(initial_simplex=np.array([p0]+[p0+pas*np.eye(6)[j] for j in range(6)]),maxiter=400,xatol=1e-3,fatol=1e-5)); q=r.x; out.append((r.fun,[q[0],q[1],Rv(q[2:5])@p[2],p[3]*(1+q[5])]))
    out.sort(key=lambda t:t[0]); return c,out,tout
if __name__=='__main__':
    ns=[int(v) for v in sys.argv[1].split(',')]; n=int(sys.argv[2]); f=int(sys.argv[3]); box=[int(v) for v in sys.argv[4].split(',')]; init=json.loads(sys.argv[5]); P={m:([init[str(m)][0],init[str(m)][1],Rzyx(*init[str(m)][2:5]),init[str(m)][5]] if str(m) in init else pose0(m,f)) for m in ns}
    c,out,tout=cherche(ns,n,f,box,P,int(sys.argv[7]) if len(sys.argv)>7 else 1200); T=[]
    for s,p in out[:6]: print('%.3f'%s,round(p[0],1),round(p[1],1),np.round(eul(p[2]),3),round(p[3],3)); T.append(np.vstack([PAL[c],PAL[tout(p)]]))
    cv2.imwrite('/tmp/v/gl%s.jpg'%sys.argv[6],np.hstack(T))
