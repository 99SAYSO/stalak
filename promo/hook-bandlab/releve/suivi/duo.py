import cv2,numpy as np,sys
# original au-dessus, le nôtre en dessous, même cadrage, en couleur ; règle en pixels 720
N=list(map(int,sys.argv[1].split(','))); x0,y0,x1,y1=map(int,sys.argv[3].split(',')); l=int(sys.argv[4]); d=sys.argv[5] if len(sys.argv)>5 else '/tmp/im3'; k=l/(x1-x0); R=[]
for src in ('/tmp/rh/%04d.png',d+'/%04d.jpg'):
    L=[]
    for n in N:
        im=cv2.imread(src%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); c=cv2.resize(im[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
        for v in range((x0+49)//50*50,x1,50): cv2.line(c,(int((v-x0)*k),0),(int((v-x0)*k),6 if v%100 else 12),(0,0,255),1)
        for v in range((y0+49)//50*50,y1,50): cv2.line(c,(0,int((v-y0)*k)),(6 if v%100 else 12,int((v-y0)*k)),(0,0,255),1); v%100 or cv2.putText(c,str(v),(14,int((v-y0)*k)+4),0,.35,(0,0,255),1)
        cv2.putText(c,str(n),(c.shape[1]-44,14),0,.45,(0,0,255),1); L.append(c)
    R.append(np.hstack(L))
cv2.imwrite(sys.argv[2],np.vstack(R),[1,92])
