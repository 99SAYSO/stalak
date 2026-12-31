# planche : morceaux agrandis, original au-dessus, nous au-dessous.  gros.py images x0,y0,x1,y1 (px 720) dossier sortie [largeur]
import cv2,numpy as np,sys
L=[int(v) for v in sys.argv[1].split(',')]; x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; W=int(sys.argv[5]) if len(sys.argv)>5 else 1900; r=[]
for n in L:
    i=cv2.imread('/tmp/rh/%04d.png'%n); j=cv2.imread(sys.argv[3]+'/%04d.jpg'%n); k=j.shape[1]/720; z=W/len(L)/(x1-x0); T=(int((x1-x0)*z),int((y1-y0)*z)); r.append(np.vstack([cv2.resize(i[y0:y1,x0:x1],T,interpolation=cv2.INTER_CUBIC),cv2.resize(j[int(y0*k):int(y1*k),int(x0*k):int(x1*k)],T,interpolation=cv2.INTER_AREA if z<k else cv2.INTER_CUBIC)]))
cv2.imwrite(sys.argv[4],np.hstack(r),[1,93])
