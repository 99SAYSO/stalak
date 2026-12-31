import sys,json,os; sys.path.insert(0,'/tmp'); from titres_fit2 import *
D.setdefault(('studio2','The STUDIO?'),[720,64,130,0,48,215]); D.setdefault(('jan21','JANUARY 21.'),[720,63,133,0,46,214]); D.setdefault(('okay','Okay.'),[720,121,190,0,46,257]); D.setdefault(('now','NOW'),[720,121,210,0,44,285]); D.setdefault(('nowdel','NOW you can'),[720,70,125,0,46,204]); D.setdefault(('nowdel','DELETE it.'),[720,85,130,0,44,342]); D.setdefault(('nowdel2','NOW you can'),[720,70,125,0,46,204]); D.setdefault(('nowdel2','DELETE it.'),[720,85,130,0,44,342])
def cache(nom):
    f=f'/tmp/v/der/net-{nom}.npy'
    if not os.path.exists(f): np.save(f,net(nom))
    return np.load(f)
def fin(nom,txt,libre=True,G=720,S=-.01,fig=None):
    N,Y=lignes(nom,cache(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; w0,wd,corps,esp,x,base=D[(nom,txt)]; best=None
    pas=np.array([1.,1.,.5,.5]+([25,.003] if libre else [])); n=len(pas)
    lo=np.array([62,40,20,60]+([500,-.04] if libre else [])); hi=np.array([125,330,70,460]+([900,.04] if libre else []))
    for dw in (0,6):
        p=np.array([np.clip(wd+dw,62.2,124.8),corps*(1-dw*.004),x,base]+([G,S] if libre else []),float)
        def R(p,s):
            g,e=(p[4],p[5]) if libre else (G,S); return cv2.GaussianBlur(rendu(txt,g,p[0],p[1],e,p[2]-30,p[3],H,W,y0),(0,0),s)
        for s,it in ((4,6),(1.5,7),(.6,7)):
            Zf=cv2.GaussianBlur(Z,(0,0),s); r=(R(p,s)-Zf).ravel(); c=r@r; lam=1e-3
            for _ in range(it):
                J=np.stack([(R(np.minimum(hi,p+pas*(np.arange(n)==i)),s)-R(np.maximum(lo,p-pas*(np.arange(n)==i)),s)).ravel() for i in range(n)],1)
                A=J.T@J; b=J.T@r; ok=False
                for _ in range(4):
                    q=np.clip(p-2*pas*np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-6),b),lo,hi); r2=(R(q,s)-Zf).ravel(); c2=r2@r2
                    if c2<c: ok=True; break
                    lam*=8
                if not ok: break
                fini=c-c2<c*1e-3; p,r,c=q,r2,c2; lam=max(lam/6,1e-6)
                if fini: break
        c=float(c/(Zf**2).sum())
        if best is None or c<best[0]: best=(c,p.copy(),R(p,.6),Zf)
    if fig: cv2.imwrite(fig,(np.stack([best[3],best[2],best[3]],2)*255).clip(0,255).astype(np.uint8))
    return best[0],best[1]
if __name__=='__main__':
    for nom in sys.argv[1].split(','):
        for i,t in enumerate(TXT[nom]):
            c,p=fin(nom,t,len(sys.argv)<3,fig=f'/tmp/v/der/fin-{nom}-{i}.png'); print(json.dumps([nom,t,round(c,4),*[round(float(v),4 if j==5 else 2) for j,v in enumerate(p)]],ensure_ascii=False),flush=True)
