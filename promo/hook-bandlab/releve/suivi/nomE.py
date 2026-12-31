# même mesure, mais le flou est fait en lumière réelle (comme dans un vrai rendu 3D) : un trait noir flou y paraît plus fin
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
G=[int(v) for v in sys.argv[2].split(',')]; MM={g:mot(g) for g in G}; REF=mot(650)[1]
for n in [int(v) for v in sys.argv[1].split(',')]:
    k='J' if n>300 else 'A'; a,b,c,d,e,f=np.array(NOM[k]['v'][n-NOM[k]['a']][:6]); q=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); ro=cv2.dilate(((q[...,2]-q[...,1])>22).astype(np.uint8),np.ones((7,7)))>0; q=q.mean(2)
    y0,y1=int(min(f,f+c*900)/1.5-62),int(max(f,f+c*900)/1.5+16); x0,x1=int(e/1.5-14),int((e+a*930)/1.5+14); r=q[y0:y1,x0:x1]; m=ro[y0:y1,x0:x1]; r=r.copy(); r[m]=np.median(r[~m]); fond=cv2.GaussianBlur(cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((27,27))),(0,0),5); o=[]
    for g,(M,L) in MM.items():
        z=REF/L
        def im(sg,dx,dy,kx):
            A=np.float32([[a*z*kx/1.5,b/1.5,0],[c*z*kx/1.5,d/1.5,0]]); A[:,2]=[e/1.5-x0-.5+dx,f/1.5-y0-.5+dy]; A[:,2]-=A[:,:2]@[40,260]; K=cv2.GaussianBlur(M,(0,0),1.1); P=cv2.warpAffine(K,A,(r.shape[1],r.shape[0]),flags=cv2.INTER_AREA); return cv2.GaussianBlur(P,(0,0),max(.25,sg)).clip(0,1)
        def rendu(p): P=im(*p[:4]); u=1+abs(p[4]); return 255*(((fond/255)**u)*(1-P)+((10/255)**u)*P)**(1/u)
        def cout(p): d=(rendu(p)-r)[~m]; return float((d**2).mean())**.5
        v=minimize(cout,[1.6,0,0,1,.8],method='Nelder-Mead',options=dict(maxiter=300,xatol=.01,fatol=.005,initial_simplex=[[1.6,0,0,1,.8],[2.4,0,0,1,.8],[1.6,1,0,1,.8],[1.6,0,1,1,.8],[1.6,0,0,1.01,.8],[1.6,0,0,1,1.4]])); o.append((round(float(v.fun),2),g,'flou',round(float(v.x[0]),2),'dx dy kx',round(float(v.x[1]),1),round(float(v.x[2]),1),round(float(v.x[3]),3),'expo',round(1+abs(float(v.x[4])),2)))
    print(n,*sorted(o)[:4],flush=True)
