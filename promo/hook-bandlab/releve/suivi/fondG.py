# couleurs du fond, original et nous, sur une grille (px 720)
import cv2,numpy as np,sys
for n in sys.argv[1].split(','):
    n=int(n)
    for t,f in (('lui','/tmp/rh/%04d.png'%n),('nous',sys.argv[2]+'/%04d.jpg'%n)):
        i=cv2.imread(f); i=i if i.shape[1]==720 else cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA); i=cv2.GaussianBlur(i.astype(np.float32),(0,0),2.5); print(n,t)
        for y in [int(v) for v in sys.argv[3].split(',')]: print('%4d'%y,' '.join('%02x%02x%02x'%tuple(int(v) for v in i[y,x][::-1]) for x in (8,50,100,180,270,360,450,540,620,670,712)))
