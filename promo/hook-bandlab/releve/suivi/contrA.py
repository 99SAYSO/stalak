import cv2,numpy as np,sys
def c(p,x0,y0,x1,y1,w):
    i=cv2.imread(p); e=i.shape[1]/720; i=i[int(y0*e):int(y1*e),int(x0*e):int(x1*e)]; i=cv2.resize(i,(w,int((y1-y0)*w/(x1-x0))),interpolation=cv2.INTER_AREA if i.shape[1]>w else cv2.INTER_CUBIC).astype(np.float32); return np.clip((i-150)*2.55,0,255).astype(np.uint8)
F=[int(v) for v in sys.argv[2].split(',')]; b=[int(v) for v in sys.argv[3].split(',')]; W=int(sys.argv[4]); d=sys.argv[5] if len(sys.argv)>5 else '/tmp/im5'
cv2.imwrite(sys.argv[1],np.vstack([np.hstack([c('/tmp/rh/%04d.png'%f,*b,W//len(F)) for f in F]),np.full((6,W//len(F)*len(F),3),255,np.uint8),np.hstack([c(d+'/%04d.jpg'%f,*b,W//len(F)) for f in F])]))
