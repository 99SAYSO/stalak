import sys; sys.path.insert(0,'/tmp'); import titres_fit2 as F
from titres_fit2 import *
def fin(nom,txt,libre):
    N,Y=lignes(nom,net(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; Zf=cv2.GaussianBlur(Z,(0,0),.6)
    wght,wdth,corps,esp,x,base=D[(nom,txt)]; best=None
    ech=np.array([3,2,1,1]+([40,.004] if libre else []))
    for dw in (0,7):
        w0=float(np.clip(wdth+dw,63,124)); p0=np.array([w0,corps*(1-dw*.006),x,base]+([700,0] if libre else []))/ech
        lo=np.array([62,40,20,60]+([400,-.04] if libre else []))/ech; hi=np.array([125,320,80,460]+([900,.04] if libre else []))/ech
        dec=lambda p:(lambda q:(q[4] if libre else 700,q[0],q[1],q[5] if libre else 0.,q[2],q[3]))(p*ech)
        def res(p):
            q=dec(p); return (cv2.GaussianBlur(rendu(txt,*q[:4],q[4]-30,q[5],H,W,y0),(0,0),.6)-Zf).ravel()
        n=len(p0); J=lambda p:np.stack([(res(np.minimum(hi,p+np.eye(n)[i]*.25))-res(np.maximum(lo,p-np.eye(n)[i]*.25)))/.5 for i in range(n)],1)
        r=least_squares(res,np.clip(p0,lo+1e-3,hi-1e-3),jac=J,bounds=(lo,hi),max_nfev=12); c=float((r.fun**2).sum()/(Zf**2).sum())
        if best is None or c<best[0]: best=(c,dec(r.x),res(r.x).reshape(H,W)+Zf,Zf)
    return best
if __name__=='__main__':
    for nom in sys.argv[1].split(','):
        for t in TXT[nom]:
            if (nom,t) not in D: print(nom,t,'pas de départ'); continue
            a=fin(nom,t,True); b=fin(nom,t,False); p,q=a[1],b[1]
            print(f'{nom:8} {t:18} libre {a[0]:.4f} wght {p[0]:.0f} wdth {p[1]:.1f} corps {p[2]:.2f} esp {p[3]*1000:+.1f} x {p[4]:.2f} base {p[5]:.2f} | 700 : {b[0]:.4f} wdth {q[1]:.1f} corps {q[2]:.2f} x {q[4]:.2f} base {q[5]:.2f}',flush=True)
            cv2.imwrite(f'/tmp/v/der/fin-{nom}-{TXT[nom].index(t)}.png',(np.stack([b[3],b[2],b[3]],2)*255).clip(0,255).astype(np.uint8))
