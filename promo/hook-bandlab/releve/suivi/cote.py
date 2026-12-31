# un côté du téléphone, vu de face et tourné à l'horizontale : cote.py piste p zl w h dossier sortie images...
import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
n,p,zl,w,h,d,out=sys.argv[1],*[float(v) for v in sys.argv[2:6]],sys.argv[6],sys.argv[7]; R=[]
for f in [int(v) for v in sys.argv[8:]]:
    m=pose(n,f)
    for q in ('/tmp/rh/%04d.png'%f,d+'/%04d.jpg'%f):
        i=cv2.imread(q)
        if i is None: continue
        a=vue(i,m,p,zl,w/2-.35,-h/2-.2,w/2+.45,h/2+.2,170); b=vue(i,m,p,zl,-w/2-.45,-h/2-.2,-w/2+.35,h/2+.2,170); R+=[np.hstack([cv2.rotate(b,0)]),np.hstack([cv2.rotate(a,0)]),np.full((4,a.shape[0],3),(0,255,255) if q.startswith('/tmp/rh') else (255,255,255),np.uint8)]
cv2.imwrite(out,np.vstack(R),[1,93])
