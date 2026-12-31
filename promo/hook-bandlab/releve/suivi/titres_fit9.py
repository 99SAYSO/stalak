import sys,json,glob; sys.path.insert(0,'/tmp'); from titres_fit8 import *
P={}
for f in sorted(glob.glob('/tmp/v/der/f8-*.txt'))+sorted(glob.glob('/tmp/v/der/f9-*.txt')):
    for l in open(f):
        try: q=json.loads(l)
        except Exception: continue
        if (q[0],q[1]) not in P or q[2]<P[(q[0],q[1])][2]: P[(q[0],q[1])]=q
def larg(txt,w,G,S,M):
    f=police(G,float(w),400); L=sum((f.getlength(txt[i]) if ' ' in txt[i:i+2] else f.getlength(txt[i:i+2])-f.getlength(txt[i+1]))/400+S+(M if txt[i]==' ' else 0) for i in range(len(txt)-1)); a=f.getbbox(txt[0],anchor='ls')[0]/400; z=f.getbbox(txt[-1],anchor='ls')[2]/400; return L+z-a,a
def affine(nom,txt,p0,fig):
    N,Y=lignes(nom,cache(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; G,S,M=p0[4:]
    if nom=='shot' and txt!='SCREENSHOT': pass
    b=Z>.5; xs=np.where(b[:,10:600].sum(0)>0)[0]+10; g,dr=xs[0]+30,xs[-1]+31; Zf=cv2.GaussianBlur(Z,(0,0),1.2); best=None
    for w in np.clip(np.arange(p0[0]-9,p0[0]+9.1,2),62,125):
        l,a=larg(txt,w,G,S,M); corps=(dr-g)/l
        for db in (-5,-3,-1,1,3,5):
            p=(w,corps,g-a*corps,p0[3]+db,G,S,M); c=float(((cv2.GaussianBlur(rendu(txt,p,H,W,y0,2),(0,0),1.2)-Zf)**2).sum())
            if best is None or c<best[0]: best=(c,p)
    p=np.array(best[1],float); L=np.arange(4); E=np.eye(7)
    for s,it in ((1.2,8),(.6,8)):
        R=lambda p:cv2.GaussianBlur(rendu(txt,p,H,W,y0),(0,0),s).ravel(); Zf=cv2.GaussianBlur(Z,(0,0),s); z=Zf.ravel(); r=R(p)-z; c=r@r; lam=1e-3
        for _ in range(it):
            J=np.stack([(R(np.minimum(HI,p+PAS*E[i]*.6))-R(np.maximum(LO,p-PAS*E[i]*.6))) for i in L],1); A=J.T@J; bb=J.T@r; ok=False
            for _ in range(5):
                q=p.copy(); q[L]-=1.2*PAS[L]*np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-6),bb); q=np.clip(q,LO,HI); r2=R(q)-z; c2=r2@r2
                if c2<c: ok=True; break
                lam*=8
            if not ok: break
            fini=c-c2<c*1e-3; p,r,c=q,r2,c2; lam=max(lam/6,1e-6)
            if fini: break
    cv2.imwrite(fig,(np.stack([Zf,R(p).reshape(H,W),Zf],2)*255).clip(0,255).astype(np.uint8)); return float(c/(z@z)),p
if __name__=='__main__':
    n,k=int(sys.argv[1]),int(sys.argv[2]); L=[q for q in P.values() if q[2]>.006][n::k]
    for q in L:
        c,p=affine(q[0],q[1],q[3:],f'/tmp/v/der/fin-{q[0]}-{TXT[q[0]].index(q[1])}.png'); print(json.dumps([q[0],q[1],round(c,4),*[round(float(v),4 if j>4 else 2) for j,v in enumerate(p)]],ensure_ascii=False),flush=True)
