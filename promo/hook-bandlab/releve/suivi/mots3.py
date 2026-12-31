# place de chaque mot de « ALL OF THEM. » : même largeur de police et même corps, x libre par mot
import sys; sys.path.insert(0,'/tmp'); a=sys.argv; sys.argv=['x']
from affine3 import *
nom,txt=a[1],a[2]; w0,c0,b0=float(a[3]),float(a[4]),float(a[5]); N,Y=lignes(nom,cache(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; K=4
def dess(w,c,b,xs):
    im=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(im); f=ImageFont.truetype(io.BytesIO(fonte(w)[1]),1).font_variant(size=c*K)
    for m,x in zip(txt.split(' '),xs):
        for ch,u in posi(w,m): d.text(((x-30+u*c)*K,(b-y0)*K),ch,font=f,fill=255,anchor='ls')
    r=cv2.resize(np.asarray(im,np.float32)/255,(W,H),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(r,(0,0),.55)
best=None
for w in (np.arange(w0-2,w0+3.1,1.) if len(a)<8 else np.arange(w0-float(a[7]),w0+float(a[7])+.01,float(a[7])/2)):
    w=max(62.,w); o=posi(w,txt); idx=[0]+[sum(len(q) for q in txt.split(' ')[:i]) for i in range(1,len(txt.split(' ')))]; xs=[float(a[6])+o[i][1]*c0 for i in idx]; p=np.array([c0,b0,*xs]); PAS=np.array([.5,.5]+[.5]*len(xs)); E=np.eye(len(p))
    for s,it in ((3,5),(.8,4)):
        Zf=cv2.GaussianBlur(Z,(0,0),s); R=lambda q:(cv2.GaussianBlur(dess(w,q[0],q[1],q[2:]),(0,0),s)-Zf).ravel(); r=R(p); c=r@r; lam=1e-3
        for _ in range(it):
            J=np.stack([(R(p+PAS*E[i])-R(p-PAS*E[i]))/(2*PAS[i]) for i in range(len(p))],1); A=J.T@J; ok=False
            for _ in range(4):
                q=p-np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),J.T@r); r2=R(q); c2=r2@r2
                if c2<c: ok=True; break
                lam*=8
            if not ok: break
            p,r,c=q,r2,c2
    e=c/(Zf.ravel()@Zf.ravel()); o=posi(w,txt); th=[o[i][1] for i in idx]; print(f'{w:.2f} écart {e:.4f} corps {p[0]:.2f} base {p[1]:.2f} x',np.round(p[2:],2).tolist(),'écart de place par rapport à la règle, en em',np.round([(p[2+i]-p[2])/p[0]-th[i] for i in range(len(th))],4).tolist(),flush=True)
