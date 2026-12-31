# distance entre le contour de nos lettres et celui de l'original, en pixels de l'original (720)
import cv2,numpy as np,sys
for n in [int(v) for v in sys.argv[1].split(',')]:
    a=cv2.imread('/tmp/rh/%04d.png'%n)[70:440].astype(np.float32); q=cv2.imread('/tmp/calq/%04d.png'%n,cv2.IMREAD_UNCHANGED); m=cv2.resize(q[:,:,3],(720,1280),interpolation=cv2.INTER_AREA)[70:440]; clair=q[q[:,:,3]>250][0,0]>128
    v=a.min(2) if clair else 255-a.max(2); k=4; V=cv2.resize(v,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); P=cv2.resize(m,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    B=(V>(140 if clair else 175)).astype(np.uint8); e=cv2.Canny(B*255,50,150); D=cv2.distanceTransform(255-e,cv2.DIST_L2,5)/k; c=cv2.Canny(((P>127)*255).astype(np.uint8),50,150)>0; d=D[c]; print(n,'écart moyen %.2f px, 95 %% sous %.2f px'%(d.mean(),np.percentile(d,95)))
