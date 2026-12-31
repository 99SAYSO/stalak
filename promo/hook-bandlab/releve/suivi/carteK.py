# ajustement d'ensemble : toutes les images d'une carte à la fois, mouvement lissé
from carteJ import *
def mesures(a):
    n,c,p,av,ap=a; I=img('/tmp/rh/%04d.png'%n); L,q,nq,o=releve(I,p,DM,S,av,ap); ok=np.isfinite(o[:,0])&(np.abs(o[:,0])<av-1)
    return [(L[i][2],L[i][3],*(q[i]+nq[i]*o[i,0]),*nq[i],{'g':.4,'d':-.35,'h':.3,'b':-.27}[L[i][0]]) for i in np.where(ok)[0]]
def suite(J,sig,lache,fixe=(3,4),tours=3):
    # J : [(n, c, pose de départ)] ; lache : par image, de combien le mouvement a le droit de changer
    P=np.array([j[2] for j in J],float); N=len(J); lib=[k for k in range(6) if k not in fixe]
    with ProcessPoolExecutor(4) as ex:
        for t in range(tours):
            M=list(ex.map(mesures,[(j[0],j[1],P[i].tolist(),(9,6,5)[min(t,2)],(12,10,9)[min(t,2)]) for i,j in enumerate(J)])); Q=[np.array(m) if len(m) else np.zeros((0,7)) for m in M]
            def dep(x):
                X=P.copy(); X[:,lib]=x.reshape(N,-1); return X
            def r(x):
                X=dep(x); o=[]
                for i in range(N):
                    if len(Q[i]): m=Q[i]; e=((ecran(X[i],np.c_[m[:,0],m[:,1],np.full(len(m),Zf)],S)-m[:,2:4])*m[:,4:6]).sum(1)+m[:,6]; o.append(3*np.sign(e)*np.sqrt(2*(np.sqrt(1+(e/1.0)**2)-1)))
                d=(X[2:]-2*X[1:-1]+X[:-2])[:,lib]/(np.array(sig)[lib]*np.array(lache)[1:-1,None]); o.append(d.ravel()); return np.concatenate(o)
            s=least_squares(r,P[:,lib].ravel(),x_scale=np.tile(np.array([1,1,3,.2,.2,.1])[lib],N),max_nfev=12); P=dep(s.x)
    E=[]
    for i in range(N):
        m=Q[i]; e=((ecran(P[i],np.c_[m[:,0],m[:,1],np.full(len(m),Zf)],S)-m[:,2:4])*m[:,4:6]).sum(1)+m[:,6] if len(m) else np.array([np.nan]); E.append((len(m),float(np.median(np.abs(e))),float(np.mean(np.abs(e)<.5))))
    return P,E
if __name__=='__main__':
    R=json.load(open('/tmp/eventail7.json')); D7={(r[0],r[1]):r[2] for r in R}; out={}
    from time import time; t0=time()
    for c,a,lac in ((1,216,[9,9,9,6,4,2]),(2,217,[6,6,4,2]),(3,217,[9,9,9,9,6,5,4,3,2]),(4,225,[9,9,9,9,6,5,4,3,2]),(0,226,[9,9,6,4,3,2])):
        J=[(n,c,D7[n,c]) for n in range(a,235)]; l=(lac+[1]*30)[:len(J)]; P,E=suite(J,[.012,.012,.02,.002,.002,.0025],l); out[c]=(a,P.tolist())
        for j,p,e in zip(J,P,E): print(j[0],'carte',c,np.round(p[[0,1,2,5]],3),e[0],round(e[1],2),round(e[2],2))
        print('temps',round(time()-t0,1))
    json.dump(out,open('/tmp/eventail8.json','w'))
