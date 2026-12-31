import cv2,numpy as np,os,sys
# largeur de la carte de devant : distance entre ses bords gauche et droit, à plusieurs hauteurs (contour blanc sur fond gris clair : on prend l'écran sombre)
def ecran(f,n,y,x0):
    im=cv2.imread(f%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); g=im.astype(np.float32).max(2)[y-3:y+4].mean(0); d=np.where(g<120)[0]; d=d[d>=x0]; return (int(d.min()),int(d.max())) if len(d) else None
for n in (206,213,215,216,217,218):
    r=[]
    for y in (470,): 
        a=ecran('/tmp/rh/%04d.png',n,y,0); p='/tmp/n/%04d.jpg' if os.path.exists(f'/tmp/n/{n:04d}.jpg') else '/tmp/im4/%04d.jpg'; b=ecran(p,n,y,0); r.append((y,'orig',a,'nôtre',b))
    print(n,r)
