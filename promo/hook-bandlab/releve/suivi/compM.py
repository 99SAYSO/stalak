# original à gauche, notre mur à droite (projeté comme dans le film), contraste poussé ; puis écart moyen hors logo, main et textes
import cv2,numpy as np,json,sys
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']; T=[]
for n in [int(v) for v in sys.argv[1].split(',')]:
    o=cv2.imread('/tmp/rh/%04d.png'%n); m=cv2.imread('/tmp/mur/%04d.png'%n); F,dx,dy,ds=V[0 if n<200 else 1]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]
    x,y=np.meshgrid(np.arange(720.),np.arange(1280.)); X=(x-240-a)/e+240; Y=(y-386-b)/e+386; q=cv2.remap(cv2.GaussianBlur(m,(0,0),.4),((X+72)*1.25-.5+.625).astype(np.float32),((Y+128)*1.25-.5+.625).astype(np.float32),cv2.INTER_LINEAR)
    f=o.astype(np.float32); k=cv2.dilate((((f[:,:,2]-f[:,:,1])>45)|(f.max(2)<75)).astype(np.uint8),np.ones((9,9)))>0; d=np.abs(f-q.astype(np.float32)).mean(2); print(n,'écart moyen',round(float(d[~k].mean()),2),'médian',round(float(np.median(d[~k])),2)); g=lambda i:((i.astype(np.float32)-110)*1.75).clip(0,255).astype(np.uint8); T.append(np.hstack([g(o),g(q)]))
cv2.imwrite(sys.argv[2],cv2.resize(np.hstack(T),None,fx=.46,fy=.46,interpolation=cv2.INTER_AREA),[1,93])
