import cv2,numpy as np,sys
d=sys.argv[1]; R=[]
for f in (301,302,304,306):
    a=cv2.imread('/tmp/rh/%04d.png'%f); b=cv2.imread(d+'/%04d.jpg'%f)
    x0,y0,x1,y1=360,530,560,680
    if b is None: b=np.zeros((1920,1080,3),np.uint8)
    A=cv2.resize(a[y0:y1,x0:x1],(420,315),interpolation=cv2.INTER_CUBIC); B=cv2.resize(b[int(y0*1.5):int(y1*1.5),int(x0*1.5):int(x1*1.5)],(420,315),interpolation=cv2.INTER_AREA); cv2.putText(A,str(f),(5,20),0,.6,(0,255,255),2); R.append(np.vstack([A,B]))
cv2.imwrite('/tmp/v/zoomR.png',np.hstack(R))
