# planche : original dessus, nous dessous. pl.py images dossier sortie largeur
import cv2,numpy as np,sys
w=int(sys.argv[4]) if len(sys.argv)>4 else 270; r=[]
for n in sys.argv[1].split(','):
    n=int(n); o=cv2.imread('/tmp/rh/%04d.png'%n); p=cv2.imread(sys.argv[2]+'/%04d.jpg'%n); r.append(np.vstack([cv2.resize(q,(w,w*16//9),interpolation=cv2.INTER_AREA) for q in (o,p)]))
cv2.imwrite(sys.argv[3],np.hstack(r),[1,92])
