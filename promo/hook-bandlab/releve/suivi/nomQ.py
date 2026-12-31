# mot « BandLab » : place, largeur et hauteur exactes (déformation affine d'un même modèle), original et nous
import cv2,numpy as np,sys
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/home/user/stalak/promo/hook-bandlab/assets/archivo-100-650.ttf',240); im=Image.new('L',(1300,320),0); d=ImageDraw.Draw(im); x=60
for c in 'BandLab': d.text((x,240),c,font=F,fill=255,anchor='ls'); x+=F.getlength(c)+2.4
m=np.asarray(im,np.float32)/255; ys,xs=np.where(m>.5); BX=(xs.min(),xs.max()+1,ys.min(),ys.max()+1)
def g(f,n):
    i=cv2.imread(f%n); return i if i.shape[1]==720 else cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA)
def pose(i,B):
    y0,y1,x0,x1=B; q=i[y0:y1,x0:x1].astype(np.float32).mean(2); f=cv2.GaussianBlur(cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((31,31))),(0,0),6); s=(1-q/f).clip(0,1); s/=np.percentile(s,99.5); s=s.astype(np.float32); b=s>.5; n,l,st,_=cv2.connectedComponentsWithStats(b.astype(np.uint8)); b=np.isin(l,[k for k in range(1,n) if st[k,4]>40]); ys,xs=np.where(b)
    sx=(xs.max()-xs.min())/(BX[1]-BX[0]); M=np.float32([[1/sx,0,BX[0]-xs.min()/sx],[0,1/sx,BX[3]-ys.max()/sx]]); best=None
    for fl in (.6,.9,1.3,1.8,2.4,3):
        K=cv2.GaussianBlur(m,(0,0),fl/sx)
        try: _,M2=cv2.findTransformECC(s,K,M.copy(),cv2.MOTION_AFFINE,(3,150,1e-7),None,1)
        except cv2.error: continue
        P=cv2.warpAffine(K,M2,(s.shape[1],s.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP); a=float((P*s).sum()/(P*P).sum()); r=float(((a*P-s)**2).sum()/(s*s).sum())
        if best is None or r<best[0]: best=(r,fl,M2)
    r,fl,M2=best; I=cv2.invertAffineTransform(M2); c=lambda X,Y: I@np.array([X,Y,1.])+[x0,y0]
    a,b_,h=c(BX[0],BX[3]),c(BX[1],BX[3]),c(BX[0],BX[2]); ce=c((BX[0]+BX[1])/2,(BX[2]+BX[3])/2); return [round(float(v),2) for v in (*ce,np.hypot(*(b_-a)),np.hypot(*(h-a)),np.degrees(np.arctan2(*(b_-a)[::-1])))]+[fl,round(r,4)]
for n,B in ((0,(980,1062,150,430)),(10,(980,1062,150,440)),(30,(1010,1085,150,470)),(45,(1020,1100,140,470)),(66,(1050,1125,130,470)),(75,(1045,1125,130,470)),(560,(1000,1075,160,470)),(575,(1010,1090,150,470))):
    for nom,f in (('original','/tmp/rh/%04d.png'),('nous',sys.argv[1]+'/%04d.jpg')):
        try: print(n,nom,pose(g(f,n),B))
        except Exception as e: print(n,nom,str(e)[:60])
