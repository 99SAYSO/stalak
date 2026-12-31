# clair.py images x0,y0,x1,y1 sortie largeur gamma [dossier] : original au-dessus, nous au-dessous, éclaircis
import cv2,numpy as np,sys
L=[int(v) for v in sys.argv[1].split(',')]; x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; W=int(sys.argv[4]); g=float(sys.argv[5]); d=sys.argv[6] if len(sys.argv)>6 else '/tmp/n'; w=W//len(L); h=int((y1-y0)*w/(x1-x0)); r=[]
for f in L:
    c=[]
    for p in ('/tmp/rh/%04d.png'%f,d+'/%04d.jpg'%f):
        i=cv2.imread(p); e=i.shape[1]/720; i=i[int(y0*e):int(y1*e),int(x0*e):int(x1*e)]; i=cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA if i.shape[1]>w else cv2.INTER_CUBIC); c.append((255*(i/255.)**g).astype(np.uint8))
    r.append(np.vstack([c[0],np.full((4,w,3),255,np.uint8),c[1]]))
cv2.imwrite(sys.argv[3],np.hstack(r),[1,92])
