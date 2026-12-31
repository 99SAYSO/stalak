import sys; sys.path.insert(0,'/tmp')
import phD
from phD import *
def regle(w,h,nx=46,ny=46,marge=1.0):
    phD.W,phD.H=w,h; phD.C=np.array([[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]]); gx,gy=np.meshgrid(np.linspace(-w/2*marge,w/2*marge,nx),np.linspace(h/2*marge,-h/2*marge,ny)); phD.P=np.c_[gx.ravel(),gy.ravel(),0*gx.ravel()]
def deq2(q): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),[3,-4,3,-.15,-.1,.1]).x
def suit(n0,m0,ns,T=None,k=(.6,5,6),ec=(10,5,2.5),poids=None,imprime=True):
    P=phD.P
    T=T or {s:lire(n0,m0,s)[0] for s in ec}; out={}; prev=[]; mm=np.array(m0,float)
    w=np.ones(len(P)) if poids is None else poids(P)
    for n in ns:
        m=mm.copy() if len(prev)<1 else (prev[-1].copy() if len(prev)<2 else prev[-1]+.6*(prev[-1]-prev[-2]))
        ref=m.copy()
        for s in ec:
            def g(x):
                v,ok=lire(n,x,s); 
                # gain et décalage de lumière
                q=ok; a,b=np.polyfit(T[s][q],v[q],1) if q.sum()>60 else (1,0); a=min(max(a,.7),1.4); e=np.where(q,(v-a*T[s]-b)/12*w,0)
                return np.r_[np.sqrt(np.log1p(e*e/2)*2)*np.sign(e),k[0]*(x[2]-ref[2]),k[1]*(x[3]-ref[3]),k[2]*(x[4]-ref[4])]
            m=least_squares(g,m,diff_step=1e-3,x_scale=[1,1,2,.2,.2,.1]).x
        v,ok=lire(n,m,ec[-1]); prev.append(m); out[n]=m
        if imprime: print(n,np.round(m,3).tolist(),'ecart',round(float(np.median(np.abs(v-T[ec[-1]])[ok])),1),np.round(np.array(pts(m,phD.C)).T).astype(int).tolist())
    return out,T
if __name__=='__main__':
    regle(3,3)
    m=deq2([[478.3,951.7],[693.4,928.9],[719.9,1152.2],[509.6,1171.7]]); print('264',np.round(m,3))
    a,T=suit(264,m,range(265,283)); b,_=suit(264,m,range(264,249,-1),T)
    m2=deq2([[488.8,911.2],[677.6,886.7],[701.7,1083.4],[516.9,1103.2]]); print('237',np.round(m2,3)); c1,_=suit(264,m2,[237,238,239,240,241],T); c2,_=suit(264,c1[237],[236,235],T)
    d={**a,**b,**c1,**c2}; json.dump({n:d[n].tolist() for n in sorted(d)},open('icD.json','w'))
