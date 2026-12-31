# les cinq cartes en éventail : pose de chacune, image par image (212 à 234)
from carteF import *
FAN=[[-4.65,-1.35,.506,-.6],[-2.62,-.13,.266,-.3],[-.09,.18,-.012,.1],[2.48,-.36,-.28,.45],[4.64,-1.37,-.556,.8]]
DM=(4.615,9.26)
def un3(a):
    n,c,p0,ten,tours=a; I=img('/tmp/rh/%04d.png'%n); p=np.array(p0,float); p0=p.copy(); ok=None
    for t in range(tours):
        L,q,nq,o=releve(I,p,DM,S,16 if t<2 else 9,18 if t<2 else 13); ok=np.isfinite(o[:,0]); 
        if ok.sum()<8: return n,c,None,int(ok.sum()),None,None
        P=np.array([[l[2],l[3],Zf] for l in L])[ok]; cible=(q+nq*np.nan_to_num(o[:,:1]))[ok]; nn=nq[ok]; bi=np.array([{'g':.4,'d':-.35,'h':.3,'b':-.27}[l[0]] for l in L])[ok]
        def r(x): return np.r_[(((ecran(x,P,S)-cible)*nn).sum(1)+bi)*3,(x-p0)/np.array(ten)]
        m=least_squares(r,p,loss='soft_l1',f_scale=1.2,x_scale=[1,1,3,.2,.2,.1]); p=m.x
    e=((ecran(p,P,S)-cible)*nn).sum(1)+bi; g=np.abs(e)<1; cote=[l[0] for i,l in enumerate(L) if ok[i]]
    return n,c,p.tolist(),int(g.sum()),float(np.median(np.abs(e))),{k:(sum(1 for i,x in enumerate(cote) if x==k and g[i]),round(float(np.median(e[[i for i,x in enumerate(cote) if x==k]])),2)) for k in 'gdhb' if k in cote}
if __name__=='__main__':
    n=int(sys.argv[1]); J=[(n,c,[CX+x,CY+y,z,-.25,0,q],(1,1,2,.1,.1,.2),6) for c,(x,y,q,z) in enumerate(FAN)]
    for r in map(un3,J): print(r[0],'carte',r[1],None if r[2] is None else np.round(r[2],3),r[3:])
