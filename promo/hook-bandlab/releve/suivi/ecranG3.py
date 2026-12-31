import sys; sys.path.insert(0,'/tmp'); from ecranG import *
L=[]
for f in range(428,453,1):
    q=face('telG2',f); q=cv2.resize(q,(217,448),interpolation=cv2.INTER_AREA); cv2.putText(q,str(f),(60,14),0,.5,(0,255,255),1); L.append(q[:425])
while len(L)<27: L.append(np.zeros_like(L[0]))
cv2.imwrite('/tmp/v/ecransG3.jpg',np.vstack([np.hstack(L[i:i+9]) for i in (0,9,18)]),[1,91])
