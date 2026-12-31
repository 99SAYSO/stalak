import cv2,numpy as np
def sombre(n):
    i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32).max(2); return cv2.erode(cv2.GaussianBlur(i,(0,0),1),np.ones((41,41)))
R=None
for n in (175,176,177,178,179,180,181,182,184):
    s=sombre(n); print(n); 
    for y in range(440,1080,80): print('  y',y,' '.join('%3d'%s[y,x] for x in range(200,620,40)))
