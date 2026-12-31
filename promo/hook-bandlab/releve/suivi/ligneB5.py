import sys; sys.path.insert(0,'/tmp'); from ligneB import *
h=9.9*.972; w=4.78
R=json.load(open('/tmp/ligneB.json')); X={r[0]:np.array(r[1][:6]) for r in R}
def ajp(n,m,larg,pr): # comme ajuste, avec les angles tenus près de l'image d'avant
    x=np.array(m,float); c=x.copy()
    for L in larg:
        for _ in range(3):
            P,N,d,f=mesure(n,x,w,h,L); ok=f>5; p0=ecran(x,P); q=ecran(x,P+N*.02); u=(q-p0)/np.linalg.norm(q-p0,axis=1)[:,None]; cb=p0+u*d[:,None]; po=np.sqrt(np.minimum(f,30)/30)*ok
            x=least_squares(lambda v:np.r_[((ecran(v,P)-cb)*u).sum(1)*po,(v[3:]-c[3:])*pr],x,loss='soft_l1',f_scale=.8).x
    P,N,d,f=mesure(n,x,w,h,3); ok=f>5; return x,float(np.sqrt(np.mean(np.clip(d[ok],-3,3)**2))),float(ok.mean())
def essai(pr,larg):
    S=[]; x=X[133]; v=np.zeros(6)
    for n in range(134,163):
        c=[]
        for q in (x+.7*v,x): c.append(ajp(n,q,larg,pr))
        y,e,o=min(c,key=lambda t:t[1]-.6*t[2]); v=y-x; x=y; S.append((n,x.tolist(),e,o))
    return S
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: Q=list(ex.map(essai,(60,150,60,150),((7,4,3),(7,4,3),(5,3),(5,3))))
    for q in Q: print('écart moyen %.3f vu %.2f'%(np.mean([r[2] for r in q]),np.mean([r[3] for r in q])))
    b=min(Q,key=lambda q:np.mean([r[2]-.6*r[3] for r in q]))
    for r in b[::2]: print(r[0],' '.join(f'{v:7.3f}' for v in r[1]),f'{r[2]:.2f} {r[3]:.2f}')
    json.dump([r for r in R if r[0]<134]+[list(r) for r in b],open('/tmp/ligneB.json','w'))
