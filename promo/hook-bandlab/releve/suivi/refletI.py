import cv2,numpy as np
# profils verticaux dans l'original : où commence le reflet du calendrier (plan I) et du logo (plan K)
for f in (512,518,525,532,536):
    i=cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32),(0,0),sigmaX=8,sigmaY=1.2)
    print(f,'x=300..440 moyenne',[(y,[int(v) for v in i[y,300:440].mean(0)[::-1]]) for y in range(1090,1280,12)])
