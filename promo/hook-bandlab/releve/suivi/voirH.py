import cv2,numpy as np
L=[474,476,478,480,484,490]; R=[]
for f in L: i=cv2.imread('/tmp/rh/%04d.png'%f)[330:1230]; cv2.putText(i,str(f),(5,28),0,.9,(0,255,255),2); R.append(i)
cv2.imwrite('/tmp/v/H6.jpg',np.vstack([np.hstack(R[:3]),np.hstack(R[3:])]),[1,90])
