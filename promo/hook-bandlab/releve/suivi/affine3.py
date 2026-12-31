# affine une ligne de titre avec de vraies polices fixes (largeur au centième) et les positions de HarfBuzz, comme dans titres.py
import sys,io,json; sys.path.insert(0,'/tmp'); sys.argv=[sys.argv[0]]+sys.argv[1:]
import numpy as np,cv2,uharfbuzz as hb
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from titres_fit6 import cache,lignes,TXT
G,S,M=718,-.025,.05; _f={}
def fonte(w):
    w=round(float(np.clip(w,62,125)),2)
    if w not in _f:
        f=instancer.instantiateVariableFont(TTFont('/tmp/ref/Archivo.ttf'),{'wght':G,'wdth':w}); b=io.BytesIO(); f.save(b); b=b.getvalue(); _f[w]=(f,b,hb.Font(hb.Face(b)))
    return _f[w]
def posi(w,txt,S=S,M=M):
    f,b,h=fonte(w); u=f['head'].unitsPerEm; x=0; o=[]; esp=f['hmtx'][f.getBestCmap()[32]][0]/u
    for i,m in enumerate(txt.split(' ')):
        if i: x+=esp+S+M
        q=hb.Buffer(); q.add_str(m); q.guess_segment_properties(); hb.shape(h,q,{'kern':True,'liga':False})
        for c,p in zip(m,q.glyph_positions): o.append((c,x)); x+=p.x_advance/u+S
    return o
def rendu(txt,p,H,W,y0,K=4,flou=.55):
    w,corps,x,base,s,m=p; o=posi(w,txt,s,m); pf=ImageFont.truetype(io.BytesIO(fonte(w)[1]),1); f=pf.font_variant(size=corps*K); im=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(im)
    for c,u in o: d.text(((x-30+u*corps)*K,(base-y0)*K),c,font=f,fill=255,anchor='ls')
    a=cv2.resize(np.asarray(im,np.float32)/255,(W,H),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(a,(0,0),flou)
if __name__=='__main__':
    nom,txt,w0,c0,x0,b0=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:7]); libre=len(sys.argv)>7
    N,Y=lignes(nom,cache(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; best=None
    for w in np.arange(max(62,w0-3),w0+1.6,.75):
        p=np.array([w,c0,x0,b0,S,M]); L=[1,2,3]+([4,5] if libre else []); PAS=np.array([1,.5,.5,.5,.002,.006]); E=np.eye(6)
        for s,it in ((2.5,4),(.8,4)):
            Zf=cv2.GaussianBlur(Z,(0,0),s); R=lambda q:(cv2.GaussianBlur(rendu(txt,q,H,W,y0,3),(0,0),s)-Zf).ravel(); r=R(p); c=r@r; lam=1e-3
            for _ in range(it):
                J=np.stack([(R(p+PAS*E[i])-R(p-PAS*E[i]))/(2*PAS[i]) for i in L],1); A=J.T@J; ok=False
                for _ in range(4):
                    q=p.copy(); q[L]-=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),J.T@r); r2=R(q); c2=r2@r2
                    if c2<c: ok=True; break
                    lam*=8
                if not ok: break
                fin=c-c2<c*2e-3; p,r,c=q,r2,c2
                if fin: break
        e=c/(Zf.ravel()@Zf.ravel()); print(f'{txt} {w:.2f} écart {e:.4f}',np.round(p,3).tolist(),flush=True)
        if best is None or e<best[0]: best=(e,p)
    print('MEILLEUR',txt,round(best[0],4),np.round(best[1],3).tolist())
