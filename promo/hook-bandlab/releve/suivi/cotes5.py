import sys; sys.path.insert(0,'/tmp'); from cotes4 import *
def un(a):
    n,p0,ten,i=a; c,m=cache(n); I=Im(n); p0=np.array(p0,float); ten=np.array(ten)
    def f(p): g,d=deux(p); return -(score(I,g,Ps,Ns,c)[0]+score(I,d,Ps,Ns,c)[0])/2+float((((p-p0)/ten)**2).sum())
    v=p0+(0 if i==0 else (np.random.RandomState(i).rand(7)*2-1)*np.array([.5,.1,.25,.8,.04,.12,.04])); r=minimize(f,v,method='Nelder-Mead',options=dict(initial_simplex=v+np.vstack([np.zeros(7),np.diag([-.2,.08,.15,.5,.03,.08,.03])]),maxiter=600,xatol=1e-3,fatol=.02)); return r.fun,r.x.tolist()
if __name__=='__main__':
    # départ : lecture à l'œil des coins (écart au centre), puis de proche en proche
    p=[4.45,-.1,-1.75,-8.55,-.115,.33,.138]; X0={479:4.35,478:4.1,477:3.75,476:3.25,475:2.75,474:2.1}; phi={479:.135,478:.125,477:.112,476:.095,475:.07,474:.045}; R={}
    with Pool(4) as P:
        for n in(479,478,477,476,475,474):
            p0=[X0[n],p[1],p[2],p[3],p[4],p[5],phi[n]]; res=P.map(un,[(n,p0,[1,.4,.6,2.5,.12,.25,.06],i) for i in range(8)]); b=min(res); p=b[1]; c,m=cache(n); I=Im(n); g,d=deux(p); R[n]=p; print(n,np.round(p,3).tolist(),round(score(I,g,Ps,Ns,c)[0],1),round(score(I,d,Ps,Ns,c)[0],1),'centre z',round(m[2],2),'rx',round(m[3],3),flush=True)
    json.dump({str(k):v for k,v in R.items()},open('/tmp/cotes5.json','w'))
