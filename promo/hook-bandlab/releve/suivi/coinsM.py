# les quatre coins (2 x 2 unités) de chaque vue moyenne, avec une règle tous les .1
import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from telu import DIM
k=160; R=[]
for nom in sys.argv[2:]:
    n=nom.rstrip('0a2') if nom in('telB0','telGa','telG2') else nom; w,h,z=DIM[n]; m=cv2.imread('/tmp/moy/%s.png'%nom); H,W=m.shape[:2]; c=int(1.6*k); L=[]
    for (y,x) in ((0,0),(0,W-c),(H-c,0),(H-c,W-c)):
        q=cv2.resize(m[y:y+c,x:x+c],None,fx=1.9,fy=1.9,interpolation=cv2.INTER_CUBIC); e=k*1.9
        for i in range(17):
            p=int(i*.1*e); u=(x/k+i*.1)-w/2-.5; v=h/2+.5-(y/k+i*.1); l=14 if i%5==0 else 7; cv2.line(q,(p,0),(p,l),(0,255,255),1); cv2.line(q,(0,p),(l,p),(0,255,255),1)
            if i%5==0 and i: cv2.putText(q,'%.2f'%u,(p-20,28),0,.42,(0,255,255),1); cv2.putText(q,'%.2f'%v,(17,p+4),0,.42,(0,255,255),1)
        L.append(q)
    cv2.putText(L[0],nom,(60,60),0,.8,(0,255,0),2); R.append(np.hstack(L))
cv2.imwrite(sys.argv[1],np.vstack(R),[1,92]); print(np.vstack(R).shape)
