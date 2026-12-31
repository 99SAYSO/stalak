# planche.py images x0,y0,x1,y1 (px 720) sortie largeur [par_ligne] : l'original seul
import cv2,numpy as np,sys
L=[int(v) for v in sys.argv[1].split(',')]; x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; W=int(sys.argv[4]); n=int(sys.argv[5]) if len(sys.argv)>5 else len(L); r=[]
for f in L:
    i=cv2.imread('/tmp/rh/%04d.png'%f)[y0:y1,x0:x1]; z=W/n/(x1-x0); i=cv2.resize(i,(int((x1-x0)*z),int((y1-y0)*z)),interpolation=cv2.INTER_CUBIC if z>1 else cv2.INTER_AREA); cv2.putText(i,str(f),(6,26),0,.8,(0,255,255),2); r.append(i)
while len(r)%n: r.append(np.zeros_like(r[0]))
cv2.imwrite(sys.argv[3],np.vstack([np.hstack(r[k:k+n]) for k in range(0,len(r),n)]),[1,92])
