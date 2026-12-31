# logo rouge vu de face, original et nous : logoR.py sortie piste image p cote [piste image p cote ...]
import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
r=[]; a=sys.argv[2:]
for i in range(0,len(a),4):
    n,f,p,c=a[i],int(a[i+1]),float(a[i+2]),float(a[i+3]); h=c*.62; K=470/(2*h); L=[]
    for d in ('/tmp/rh/%04d.png'%f,'/tmp/n/%04d.jpg'%f): L.append(vue(cv2.imread(d),pose(n,f),p,p,-h,-h,h,h,K))
    r.append(np.vstack(L))
cv2.imwrite(sys.argv[1],np.hstack(r),[1,94])
