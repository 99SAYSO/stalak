# luminosité du fond au fil du temps, original : quelques points loin des objets
import cv2,numpy as np,sys
a,b=int(sys.argv[1]),int(sys.argv[2]); P=[(20,30),(360,40),(700,30),(20,300),(700,300),(20,700),(700,700),(20,1240),(360,1250),(700,1240)]
for n in range(a,b,int(sys.argv[3]) if len(sys.argv)>3 else 1):
    o=cv2.imread('/tmp/rh/%04d.png'%n); print(n,' '.join('%02x%02x%02x'%tuple(int(v) for v in np.median(o[max(0,y-6):y+7,max(0,x-6):x+7].reshape(-1,3),0)[::-1]) for x,y in P))
