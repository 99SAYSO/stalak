import cv2,numpy as np,sys
F=[int(v) for v in sys.argv[1].split(',')]; d=sys.argv[2]; H=[[],[]]
for f in F:
    for k,p in enumerate(('/tmp/rh/%04d.png'%f,d+'/%04d.jpg'%f)):
        i=cv2.imread(p); i=i if i.shape[1]==720 else cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA); i=i.astype(np.float32); r=i[...,2]-(i[...,0]+i[...,1])/2; r=cv2.GaussianBlur(r,(0,0),2); v=np.clip(r*7+20,0,255).astype(np.uint8); H[k].append(cv2.resize(v,(240,427)))
cv2.imwrite('/tmp/rouge.jpg',np.vstack([np.hstack(H[0]),np.hstack(H[1])]))
