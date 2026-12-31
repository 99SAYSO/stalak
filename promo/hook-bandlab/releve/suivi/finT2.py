import sys,io; sys.path.insert(0,'/tmp'); a=sys.argv; sys.argv=['x']
import numpy as np,cv2,uharfbuzz as hb
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
Z=np.load('/tmp/v/der/finT.npy'); H,W=Z.shape; T='January 21. Free.'; y0=940; _f={}
def fonte(w,g):
    k=(round(float(w),1),int(g))
    if k not in _f:
        f=instancer.instantiateVariableFont(TTFont('/tmp/ref/Archivo.ttf'),{'wght':k[1],'wdth':k[0]}); b=io.BytesIO(); f.save(b); b=b.getvalue(); h=hb.Font(hb.Face(b)); q=hb.Buffer(); q.add_str(T); q.guess_segment_properties(); hb.shape(h,q,{'kern':True,'liga':False}); _f[k]=(ImageFont.truetype(io.BytesIO(b),1),[p.x_advance/f['head'].unitsPerEm for p in q.glyph_positions])
    return _f[k]
def rendu(w,g,p,K=3):
    c,x,b,s,m=p; f,A=fonte(w,g); f=f.font_variant(size=c*K); im=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(im)
    for ch,v in zip(T,A): d.text((x*K,(b-y0)*K),ch,font=f,fill=255,anchor='ls'); x+=(v+s+(m if ch==' ' else 0))*c
    return cv2.GaussianBlur(cv2.resize(np.asarray(im,np.float32)/255,(W,H),interpolation=cv2.INTER_AREA),(0,0),.55)
for w,g in [tuple(map(float,q.split(','))) for q in a[1].split(';')]:
    A=fonte(w,g)[1]; p=np.array([586/(sum(A)-.02*17-.05),65.,1017.,-.02,0.]); PAS=np.array([.5,.5,.5,.002,.006]); E=np.eye(5)
    for s,it in ((2.5,4),(.8,4)):
        Zf=cv2.GaussianBlur(Z,(0,0),s); R=lambda q:(cv2.GaussianBlur(rendu(w,g,q),(0,0),s)-Zf).ravel(); r=R(p); c=r@r; lam=1e-3
        for _ in range(it):
            J=np.stack([(R(p+PAS*E[i])-R(p-PAS*E[i]))/(2*PAS[i]) for i in range(5)],1); M=J.T@J; ok=False
            for _ in range(4):
                q=p-np.linalg.solve(M+lam*np.diag(np.diag(M)+1e-9),J.T@r); r2=R(q); c2=r2@r2
                if c2<c: ok=True; break
                lam*=8
            if not ok: break
            p,r,c=q,r2,c2
    print(f'largeur {w} graisse {g:.0f} écart {c/(Zf.ravel()@Zf.ravel()):.4f} corps {p[0]:.2f} x {p[1]:.2f} base {p[2]:.2f} lettres {p[3]:.4f} mots {p[4]:.4f}',flush=True)
