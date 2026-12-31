# original seul agrandi : seul.py images x0,y0,x1,y1 sortie largeur par_ligne
import cv2,numpy as np,sys
L=[int(v) for v in sys.argv[1].split(',')]; x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; W=int(sys.argv[4]); n=int(sys.argv[5]); w=W//n; h=int((y1-y0)*w/(x1-x0)); R=[]
c=[cv2.putText(cv2.resize(cv2.imread('/tmp/rh/%04d.png'%f)[y0:y1,x0:x1],(w,h),interpolation=cv2.INTER_CUBIC),str(f),(5,20),0,.6,(0,255,255),2) for f in L]
while len(c)%n: c.append(np.zeros_like(c[0]))
cv2.imwrite(sys.argv[3],np.vstack([np.hstack(c[i:i+n]) for i in range(0,len(c),n)]),[1,93])
