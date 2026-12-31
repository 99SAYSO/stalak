# décalage du mot « BandLab » lettre par lettre (en pixels de 720), entre l'original et notre rendu
import cv2,numpy as np,json,sys
NOM=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/nom.json'))
for n in [int(v) for v in sys.argv[1].split(',')]:
    k='J' if n>300 else 'A'; a,b,c,d,e,f=NOM[k]['v'][n-NOM[k]['a']][:6]; P=[]; pas=2.
    for p in ('/tmp/rh/%04d.png'%n,sys.argv[2]+'/%04d.jpg'%n):
        q=cv2.imread(p).astype(np.float32).mean(2); s=q.shape[1]/1080
        if s>=1: q=cv2.GaussianBlur(q,(0,0),.7); q=cv2.resize(q,(720,1280),interpolation=cv2.INTER_AREA); s=2/3
        X,Y=np.meshgrid(np.arange(-60,1010,pas),np.arange(-190,20,pas)); P.append(cv2.remap(q,((a*X+b*Y+e)*s-.5).astype(np.float32),((c*X+d*Y+f)*s-.5).astype(np.float32),cv2.INTER_CUBIC))
    o=[]
    for x0 in range(0,900,150):
        i=int((x0+60)/pas); j=int((x0+60+170)/pas); u=[(cv2.GaussianBlur(z,(0,0),2)[15:-4,i:j]) for z in P]; u=[(z-z.mean())/z.std() for z in u]; H=cv2.createHanningWindow((u[0].shape[1],u[0].shape[0]),cv2.CV_32F); (dx,dy),r=cv2.phaseCorrelate(u[0].astype(np.float32),u[1].astype(np.float32),H); o.append('%5.2f %5.2f'%(dx*pas*a/1.5,dy*pas*d/1.5))
    print(n,' | '.join(o))
