import cv2,numpy as np
R=[]
for k in ((314,315,316),(317,318,319),(320,321,322)):
    L=[]
    for f in k:
        a=cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32); b=cv2.resize(cv2.imread('/tmp/np/%04d.jpg'%f),(720,1280),interpolation=cv2.INTER_AREA).astype(np.float32)
        d=np.clip((a-b)[1000:1280]*1.6,0,255).astype(np.uint8); d=cv2.resize(d,(560,218)); cv2.putText(d,str(f),(5,20),0,.6,(0,255,255),2); L.append(d)
    R.append(np.hstack(L))
cv2.imwrite('/tmp/v/pousD.png',np.vstack(R))
