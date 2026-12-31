import cv2,numpy as np,sys
# contour de nos lettres (rose) posé sur l'image de l'original, zone des titres
L=[int(v) for v in sys.argv[1].split(',')]; sortie=sys.argv[2]; col=int(sys.argv[3]) if len(sys.argv)>3 else 4; T=[]
for n in L:
    a=cv2.imread('/tmp/rh/%04d.png'%n); q=cv2.imread('/tmp/calq/%04d.png'%n,cv2.IMREAD_UNCHANGED)[:,:,3]
    k=2; A=cv2.resize(a[70:440],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); m=cv2.resize(q,(1440,2560),interpolation=cv2.INTER_AREA)[140:880]; c,_=cv2.findContours((m>127).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE); cv2.drawContours(A,c,-1,(255,0,255),1); cv2.putText(A,str(n),(1330,40),0,1,(0,255,0),2); T.append(A)
while len(T)%col: T.append(np.zeros_like(T[0]))
cv2.imwrite(sortie,cv2.resize(np.vstack([np.hstack(T[i:i+col]) for i in range(0,len(T),col)]),None,fx=2000/(1440*col),fy=2000/(1440*col),interpolation=cv2.INTER_AREA),[1,93])
