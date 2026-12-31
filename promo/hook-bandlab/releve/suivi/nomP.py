# place et taille du mot « BandLab » : boîte de l'encre, original et nous
import cv2,numpy as np,sys
def g(f,n):
    im=cv2.imread(f%n); return im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA)
def boite(i,y0,y1,x0,x1):
    q=i[y0:y1,x0:x1].astype(np.float32).mean(2); f=cv2.GaussianBlur(cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((31,31))),(0,0),6); s=(1-q/f).clip(0,1); s/=np.percentile(s,99.7); b=s>.45; n,l,st,_=cv2.connectedComponentsWithStats(b.astype(np.uint8)); b=np.isin(l,[k for k in range(1,n) if st[k,4]>40]); ys,xs=np.where(b); 
    # B : première lettre, b : dernière ; hauteur par colonnes
    return xs.min()+x0,xs.max()+1+x0,ys.min()+y0,ys.max()+1+y0,round(float(s.sum()))
for n,B in ((30,(1015,1085,150,470)),(66,(1050,1125,130,470)),(75,(1045,1125,130,470)),(0,(980,1062,150,430)),(560,(1000,1075,160,470))):
    try: print(n,'original',boite(g('/tmp/rh/%04d.png',n),*B),'nous',boite(g(sys.argv[1]+'/%04d.jpg',n),*B))
    except Exception as e: print(n,e)
