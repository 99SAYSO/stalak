import cv2,sys,numpy as np
o=sys.argv[1]; L=[]
for n in map(int,sys.argv[2:]):
    im=cv2.imread(f'rh/{n:04d}.png')
    for x in range(0,720,50): cv2.line(im,(x,0),(x,1280),(255,255,0) if x%100 else (0,255,255),1); cv2.putText(im,str(x),(x+2,382),0,.5,(0,255,0),1)
    for y in range(0,1280,50): cv2.line(im,(0,y),(720,y),(255,255,0) if y%100 else (0,255,255),1); cv2.putText(im,str(y),(2,y-3),0,.5,(0,255,0),1)
    cv2.putText(im,f'#{n}',(600,420),0,1,(0,255,0),2); L.append(im[360:1240])
cv2.imwrite(o,np.hstack(L),[1,92])
