import cv2,numpy as np,json,sys
from PIL import Image,ImageDraw,ImageFont
from scipy.optimize import minimize
sys.path.insert(0,'/tmp'); from titres import SEG,L,masque
TXT={'dont':["DON’T DELETE","BANDLAB."],'nonyet':["NOT YET."],'first':["First,"],'get':["get your","SONGS out."],'every':["EVERY","SINGLE ONE."],'then':["Then"],'shot':["SCREENSHOT","your presets."],'all':["ALL OF THEM."],'because':["Because"],'jan22':["JANUARY 22."],'studio':["the STUDIO"],'behind':["goes behind a","MEMBERSHIP."],'bring':["Now bring","it ALL"],'trak':["to TrakRec."],'presets':["Your PRESETS?"],'rebuild':["We REBUILD them."],'studio2':["The STUDIO?"],'jan21':["JANUARY 21."],'okay':["Okay."],'now':["NOW"],'nowdel':["NOW you can","DELETE it."],'nowdel2':["NOW you can","DELETE it."]}
K=4
polices={}
def police(wght,wdth,corps):
    f=ImageFont.truetype('/tmp/ref/Archivo.ttf',corps); f.set_variation_by_axes([wght,wdth]); return f
def rendu(txt,wght,wdth,taille,esp,x,base,H,W,y0,flou=.55):
    # taille, x, base en px 720 ; image K fois plus fine puis réduite
    f=police(wght,wdth,taille*K); im=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(im); px=x*K
    for i,c in enumerate(txt):
        d.text((px,(base-y0)*K),c,font=f,fill=255,anchor='ls')
        if i+1<len(txt): px+=(f.getlength(c) if ' ' in txt[i:i+2] else f.getlength(txt[i:i+2])-f.getlength(txt[i+1]))+esp*taille*K
    a=np.asarray(im,np.float32)/255; a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(a,(0,0),flou)
def net(nom):
    a,b,c=[(a,b,c) for n,a,b,c in SEG if n==nom][0]
    M=np.min([masque(L(n),c) for n in range(min(a+3,b),b+1,max(1,(b-a)//14))],0); return M
def lignes(nom,M):
    z=M[95:425,40:640]; bg=np.percentile(z,30); fg=np.percentile(z,99.3); N=((M-bg)/(fg-bg)).clip(0,1); p=(N[95:425,44:634]>.6).sum(1); T=TXT[nom]
    if len(T)==1: return N,[(95,min(425,95+int(np.where(p>0)[0].max())+8))] if nom not in('dont',) else [(95,340)]
    # creux entre les deux lignes
    i=70+int(np.argmin(p[70:150])); return N,[(95,95+i+1),(95+i-1,425)]
def ajuste(txt,N,y0,y1,dep=None):
    x0,x1=30,652; Z=N[y0:y1,x0:x1]; H,W=Z.shape
    b=Z>.5; xs=np.where(b[:,8:-8].sum(0)>0)[0]+8; ys=np.where(b[:,18:600].sum(1)>1)[0]
    g,d=xs[0]+x0,xs[-1]+x0+1
    def cout(p,rend=False):
        wght,wdth,taille,esp,x,base=p
        if not(100<=wght<=900 and 62<=wdth<=125 and 40<taille<320): return 9
        R=rendu(txt,wght,wdth,taille,esp,x-x0,base,H,W,y0); return R if rend else float(((R-Z)**2).mean()/ (Z**2).mean())
    best=None
    for wdth in (62,70,78,86,94,102,110,118,125):
        for wght in (650,750,850):
            f=police(wght,wdth,400); l=f.getlength(txt); bb=f.getbbox(txt,anchor='ls'); larg=(bb[2]-bb[0])/400; taille=(d-g)/larg; x=g-bb[0]/400*taille
            # ligne de base : essayer par le bas ou le haut des capitales
            for base in np.arange(y0+20,min(y1,y0+240),6):
                c=cout((wght,wdth,taille,0,x,base))
                if best is None or c<best[0]: best=(c,(wght,wdth,taille,0,x,base))
    r=minimize(cout,best[1],method='Nelder-Mead',options=dict(initial_simplex=[best[1]]+[tuple(v+(dv if i==j else 0) for j,v in enumerate(best[1])) for i,dv in enumerate((40,3,2,.006,1.5,2))],maxiter=260,xatol=.02,fatol=1e-6))
    return r.fun,r.x,Z,cout(r.x,True)
if __name__=='__main__':
    noms=sys.argv[1].split(',') if len(sys.argv)>1 else [s[0] for s in SEG]
    for nom in noms:
        N,Y=lignes(nom,net(nom)); out=[]
        for t,(y0,y1) in zip(TXT[nom],Y):
            c,p,Z,R=ajuste(t,N,y0,y1); out.append(np.stack([Z,R,Z],2)); print(f'{nom:8} {t:18} écart {c:.4f} wght {p[0]:.0f} wdth {p[1]:.1f} corps {p[2]:.2f} esp {p[3]*1000:+.1f}‰ x {p[4]:.2f} base {p[5]:.2f}',flush=True)
        cv2.imwrite(f'/tmp/v/der/fit-{nom}.png',(np.vstack(out)*255).astype(np.uint8))
