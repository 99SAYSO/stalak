from carteM import *
C6={r[0]:r[1] for r in json.load(open('/tmp/carC6.json'))}; K={c:dict(zip(range(v[0],235),v[1])) for c,v in ((int(c),v) for c,v in json.load(open('/tmp/eventail8.json')).items())}
MIL={2:dict(g=7,d=3.5,h=7.2,b=3.4),1:dict(g=5.2,d=4.4,h=6,b=5.6),3:dict(g=6.4,d=3.2,h=6.5,b=3),4:dict(g=7.6,d=2.8,h=7,b=3.2),0:dict(g=4.5,d=5,h=5,b=6)}
def ajm(a):
    n,c,p0,ten,av=a; I=img('/tmp/rh/%04d.png'%n); p0=np.array(p0,float); best=None
    for dep in ([0,0],[.25,0],[-.25,0],[.5,0],[-.5,0]):
        p=p0.copy(); p[0]+=dep[0]
        for t in range(6):
            L,q,nq,o,h=milieu(I,p,av if t<3 else 7,(av if t<3 else 7)+8); m=np.array([MIL[c][l[0]] for l in L]); ok=np.isfinite(o)
            if ok.sum()<8: break
            P=np.array([[l[2],l[3],Zf] for l in L])[ok]; cible=(q+nq*np.nan_to_num(o-m)[:,None])[ok]; nn=nq[ok]
            r=lambda x: np.r_[((ecran(x,P,S)-cible)*nn).sum(1)*2,(x-p0)/np.array(ten)]
            p=least_squares(r,p,loss='soft_l1',f_scale=1.5,x_scale=[1,1,3,.2,.2,.1]).x
        else:
            e=np.abs(((ecran(p,P,S)-cible)*nn).sum(1)); sc=(e<1.5).sum()-.3*(((p-p0)/np.array(ten))**2).sum()
            if best is None or sc>best[0]: best=(sc,p,{s:(int(sum(1 for i,l in enumerate(np.array(L,object)[ok]) if l[0]==s and e[i]<1.5))) for s in 'gdhb'},float(np.median(e)))
    return n,c,best
if __name__=='__main__':
    m=lambda a,b,u:(np.array(a)+(np.array(b)-np.array(a))*u).tolist(); A,B=C6[211],K[2][217]; J=[]
    for n,u in ((212,.12),(213,.2),(214,.47),(215,.73),(216,.95)): J.append((n,2,m(A,B,u),(.5,.15,.6,.02,.02,.03),14))
    A=C6[179]; J+=[(178,2,[A[0]-.2,A[1]+.08,A[2]+.12,-.25,-.145,-.14],(.3,.15,.3,.01,.01,.03),12),(177,2,[A[0]-.4,A[1]+.14,A[2]+.2,-.25,-.14,-.13],(.3,.15,.3,.01,.01,.03),12)]
    F=[-2.6,-1.67,-.5,-.15,-.01,.245]; Z=[-.3,-1.32,-.5,-.15,-.01,-.01]
    for n,x,q in ((213,-.35,-.015),(214,-.85,.04),(215,-1.38,.11),(216,-1.72,.162),(217,-2.08,.207)): J.append((n,1,[x,-1.33-.35*((x+.1)/2.5)**2,-.5,-.15,-.01,q],(.4,.12,.05,.005,.005,.05),14))
    for n,x,q in ((224,-2.9,.28),(225,-3.7,.37),(226,-4.3,.45),(227,-4.65,.49),(228,-4.85,.51)): J.append((n,0,[x,-1.33-1.37*((x+.1)/4.85)**2,-.85,-.15,-.01,q],(.4,.12,.05,.005,.005,.05),14))
    for n,x,q in ((225,.05,-.03),(226,1.0,-.15),(227,2.2,-.27),(228,3.2,-.39)): J.append((n,4,[x,-1.33-1.4*((x+.1)/4.76)**2,.6,-.15,-.01,q],(.4,.12,.05,.005,.005,.06),14))
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(ajm,J))
    for r,j in zip(R,J): print(r[0],'carte',r[1],'départ',np.round(np.array(j[2])[[0,1,2,5]],2),'->',None if r[2] is None else (np.round(r[2][1],3),r[2][2],round(r[2][3],2)))
    json.dump([(r[0],r[1],r[2] and r[2][1].tolist()) for r in R],open('/tmp/flous.json','w'))
