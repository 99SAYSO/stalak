# profil d'un jambage du mot « BandLab » : la barre du L et celle du d, moyennées sur leur hauteur, chez lui et chez nous
import cv2,numpy as np,json,sys
NOM=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/nom.json'))
from PIL import ImageFont
F=ImageFont.truetype('/home/user/stalak/promo/hook-bandlab/assets/archivo-100-650.ttf',240); xL=sum(F.getlength(c)+2.4 for c in 'Band')
for n in [int(v) for v in sys.argv[1].split(',')]:
    k='J' if n>300 else 'A'; a,b,c,d,e,f=NOM[k]['v'][n-NOM[k]['a']][:6]
    for nom,p in (('lui','/tmp/rh/%04d.png'%n),('nous',sys.argv[2]+'/%04d.jpg'%n)):
        q=cv2.imread(p).astype(np.float32).mean(2); s=q.shape[1]/1080
        if s>=1: q=cv2.GaussianBlur(q,(0,0),.6); q=cv2.resize(q,(720,1280),interpolation=cv2.INTER_AREA); s=2/3
        xs=np.arange(xL-24,xL+90,4.); ys=np.arange(-140,-50,6.); X,Y=np.meshgrid(xs,ys); mx=((a*X+b*Y+e)*s-.5+s*0).astype(np.float32); my=((c*X+d*Y+f)*s-.5).astype(np.float32)
        v=cv2.remap(q,mx,my,cv2.INTER_CUBIC).mean(0); print(n,nom,*v.round().astype(int))
