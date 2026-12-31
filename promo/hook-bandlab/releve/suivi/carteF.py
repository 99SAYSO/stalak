# ajuste la pose d'une carte sur ses bords intérieurs (toutes images d'un lot), largeur et hauteur d'écran communes
from carte6 import *
from concurrent.futures import ProcessPoolExecutor
def un(a):
    n,p,dim,s,tours=a; I=img('/tmp/rh/%04d.png'%n); p=np.array(p,float); dim=list(dim)
    for t in range(tours):
        L,q,nq,o=releve(I,p,dim,s); ok=np.isfinite(o[:,0]); 
        if ok.sum()<20: return n,p.tolist(),None,int(ok.sum()),None
        P=np.array([[l[2],l[3],Zf] for l in L])[ok]; cible=(q+nq*(np.nan_to_num(o[:,:1])-.0))[ok]; nn=nq[ok]; bi=np.array([{'g':.4,'d':-.35,'h':.3,'b':-.27}[l[0]] for l in L])[ok]
        def r(x):
            e=((ecran(x[:6],P,s)-cible)*nn).sum(1)+bi; return np.r_[e*3,(x[:6]-p)/np.array([1,1,2,.15,.15,.1])*.3]
        m=least_squares(r,p,loss='soft_l1',f_scale=1.5,x_scale=[1,1,3,.2,.2,.1]); p=m.x
    e=((ecran(p,P,s)-cible)*nn).sum(1)+bi; return n,p.tolist(),float(np.median(np.abs(e))),int(ok.sum()),[float(np.median(e[[i for i,l in enumerate(np.array(L,object)[ok]) if l[0]==c]])) if any(l[0]==c for l in np.array(L,object)[ok]) else None for c in 'gdhb']
if __name__=='__main__':
    # largeur et hauteur : on essaie plusieurs formes, la bonne laisse le moins d'écart
    F=[184,192,196,200,204,208]
    with ProcessPoolExecutor(4) as ex:
        for w in (4.5,4.6,4.7,4.8):
            R=list(ex.map(un,[(n,anc(n),(w,9.26),S,4) for n in F])); print(w,'écart médian',np.round([r[2] for r in R],3),'moy %.3f'%np.mean([r[2] for r in R]),R[3][4])
        print(R[3])
