# graisse, flou et force (opacité) du mot « BandLab » dans l'original : trois inconnues, un seul modèle déformé
import cv2,numpy as np,io,sys,json
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from scipy.optimize import minimize
NOM=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/nom.json'))
def mot(g):
    f=instancer.instantiateVariableFont(TTFont('/tmp/ref/Archivo.ttf'),{'wght':g,'wdth':100}); b=io.BytesIO(); f.save(b); b.seek(0); F=ImageFont.truetype(b,240); im=Image.new('L',(1100,360),0); d=ImageDraw.Draw(im); x=40
    for c in 'BandLab': d.text((x,260),c,font=F,fill=255,anchor='ls'); x+=F.getlength(c)+2.4
    return np.asarray(im,np.float32)/255,x-40
MM={g:mot(g) for g in (560,620,650)}; REF=MM[650][1]
for n in [int(v) for v in sys.argv[1].split(',')]:
    k='J' if n>300 else 'A'; a,b,c,d,e,f,_=np.array(NOM[k]['v'][n-NOM[k]['a']]); q=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); ro=cv2.dilate(((q[...,2]-q[...,1])>22).astype(np.uint8),np.ones((7,7)))>0; q=q.mean(2)
    y0,y1=int(min(f,f+c*900)/1.5-62),int(max(f,f+c*900)/1.5+16); x0,x1=int(e/1.5-14),int((e+a*930)/1.5+14); r=q[y0:y1,x0:x1]; m=ro[y0:y1,x0:x1]; r=r.copy(); r[m]=np.median(r[~m]); fond=cv2.GaussianBlur(cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((27,27))),(0,0),5); s=((fond-r)/(fond-9)).clip(0,1); s[m]=0; o=[]
    for g,(M,L) in MM.items():
        z=REF/L # même largeur de mot
        def im(sg,dx,dy,kx): 
            A=np.float32([[a*z*kx/1.5,b/1.5,0],[c*z*kx/1.5,d/1.5,0]]); A[:,2]=[e/1.5-x0-.5+dx,f/1.5-y0-.5+dy]; A[:,2]-=A[:,:2]@[40,260]; K=cv2.GaussianBlur(M,(0,0),1.1); P=cv2.warpAffine(K,A,(s.shape[1],s.shape[0]),flags=cv2.INTER_AREA); return cv2.GaussianBlur(P,(0,0),max(.25,sg))
        def cout(p):
            P=im(*p); al=float((P*s).sum()/(P*P).sum()); cout.a=al; return float(((al*P-s)**2).mean())**.5*206
        v=minimize(cout,[1.5,0,0,1],method='Nelder-Mead',options=dict(maxiter=220,xatol=.01,fatol=.005,initial_simplex=[[1.5,0,0,1],[2.2,0,0,1],[1.5,1,0,1],[1.5,0,1,1],[1.5,0,0,1.01]])); cout(v.x); o.append((round(v.fun,2),g,'flou',round(v.x[0],2),'force',round(cout.a,2),'dx dy',round(v.x[1],1),round(v.x[2],1),round(v.x[3],3)))
    print(n,*sorted(o)[:3],flush=True)
