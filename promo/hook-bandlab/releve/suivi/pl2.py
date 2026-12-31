# pl2.py images sortie largeur par_ligne [x0,y0,x1,y1] : original au-dessus, nous au-dessous, par rangées
import cv2,numpy as np,sys
L=[int(v) for v in sys.argv[1].split(',')]; W=int(sys.argv[3]); n=int(sys.argv[4]); x0,y0,x1,y1=[int(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else (0,0,720,1280); d=sys.argv[6] if len(sys.argv)>6 else '/tmp/n'; w=W//n; h=int((y1-y0)*w/(x1-x0)); R=[]
for k in range(0,len(L),n):
    a,b=[],[]
    for f in L[k:k+n]:
        for lst,p in ((a,'/tmp/rh/%04d.png'%f),(b,d+'/%04d.jpg'%f)):
            i=cv2.imread(p); e=i.shape[1]/720; i=i[int(y0*e):int(y1*e),int(x0*e):int(x1*e)]; i=cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA if i.shape[1]>w else cv2.INTER_CUBIC); cv2.putText(i,str(f),(5,20),0,.6,(0,255,255),2); lst.append(i)
    while len(a)<n: a.append(np.zeros((h,w,3),np.uint8)); b.append(a[-1])
    R+=[np.hstack(a),np.hstack(b),np.full((6,w*n,3),255,np.uint8)]
cv2.imwrite(sys.argv[2],np.vstack(R),[1,91])
