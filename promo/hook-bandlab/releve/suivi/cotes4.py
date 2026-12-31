import sys; sys.path.insert(0,'/tmp'); from cotes3 import *
def deux(p): X,xc,y,z,rx,th,ph=p; return np.array([xc-X,y,z,rx,th,ph]),np.array([xc+X,y,z,rx,-th,-ph])
def fit(a):
    n,p0,ten,essais=a; c,m=cache(n); I=Im(n); p0=np.array(p0,float)
    def f(p): g,d=deux(p); return -(score(I,g,Ps,Ns,c)[0]+score(I,d,Ps,Ns,c)[0])/2+float((((p-p0)/np.array(ten))**2).sum())
    best=None
    for i in range(essais):
        v=p0+(0 if i==0 else (np.random.RandomState(i).rand(7)*2-1)*np.array([.35,.1,.25,.8,.04,.12,.04])); r=minimize(f,v,method='Nelder-Mead',options=dict(initial_simplex=v+np.vstack([np.zeros(7),np.diag([.15,.08,.15,.5,.03,.08,.03])]),maxiter=600,xatol=1e-3,fatol=.02)); 
        if best is None or r.fun<best.fun: best=r
    g,d=deux(best.x); return n,best.x.tolist(),round(score(I,g,Ps,Ns,c)[0],1),round(score(I,d,Ps,Ns,c)[0],1)
if __name__=='__main__':
    p=[4.41,-.13,-1.74,-8.3,-.12,.335,.136]; ten=[1.5,.5,1.5,5,.15,.5,.12]
    with Pool(4) as P:
        for r in P.imap(fit,[(n,p,ten,4) for n in(483,488,493,480)]): print(r[0],np.round(r[1],3).tolist(),r[2:],flush=True)
