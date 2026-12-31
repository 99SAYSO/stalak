# police du mot « BandLab » sous le logo : on déforme chaque candidate (affine) sur l'original et on garde la plus proche
import cv2,numpy as np,io,sys
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
def mot(w,g,e=0.):
    f=instancer.instantiateVariableFont(TTFont('/tmp/ref/Archivo.ttf'),{'wght':g,'wdth':w}); b=io.BytesIO(); f.save(b); b.seek(0); F=ImageFont.truetype(b,240); im=Image.new('L',(1300,320),0); d=ImageDraw.Draw(im); x=60
    for c in 'BandLab': d.text((x,240),c,font=F,fill=255,anchor='ls'); x+=F.getlength(c)+e*240
    return np.asarray(im,np.float32)/255,x
CAND=[tuple(map(float,q.split(','))) for q in sys.argv[2].split(';')]; TR=[int(v) for v in sys.argv[1].split(',')]
R=[]
for n in TR:
    i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32).mean(2); y0,y1,x0,x1=[int(v) for v in sys.argv[3].split(',')]; q=i[y0:y1,x0:x1]; fond=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((31,31))); fond=cv2.GaussianBlur(fond,(0,0),6); s=(1-q/fond).clip(0,1); s/=np.percentile(s,99.5); R.append((n,s.astype(np.float32)))
for w,g,e in CAND:
    m,L=mot(w,g,e); o=[]
    for n,s in R:
        b=s>.5; ys,xs=np.where(b); sx=(xs.max()-xs.min())/(L-75.); M=np.float32([[1/sx,0,60-xs.min()/sx],[0,1/sx,240-ys.max()/sx]]); best=None
        for fl in (.7,1.2,1.8):
            K=cv2.GaussianBlur(m,(0,0),fl/sx)
            try: cc,M2=cv2.findTransformECC(s,K,M.copy(),cv2.MOTION_AFFINE,(3,150,1e-7),None,1)
            except cv2.error: continue
            P=cv2.warpAffine(K,M2,(s.shape[1],s.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP); a=float((P*s).sum()/(P*P).sum()); r=float(((a*P-s)**2).sum()/(s*s).sum())
            if best is None or r<best[0]: best=(r,fl,M2,a)
        o.append((n,round(best[0],4),best[1],round(float(best[2][1,1]/best[2][0,0]),3)) if best else (n,'?'))
    print(f'largeur {w:.0f} graisse {g:.0f} lettres {e:+.3f}',o,'moyenne',round(float(np.mean([q[1] for q in o if q[1]!='?'])),4),flush=True)
