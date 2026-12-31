# zooms.py n dossier sortie x,y,x,y,... : petits carrés (60 px) agrandis, original au-dessus, nous au-dessous
import cv2,numpy as np,sys
n=int(sys.argv[1]); C=[int(v) for v in sys.argv[4].split(',')]; T=int(sys.argv[5]) if len(sys.argv)>5 else 60; r=[]
i=cv2.imread('/tmp/rh/%04d.png'%n); j=cv2.imread(sys.argv[2]+'/%04d.jpg'%n); k=j.shape[1]/720; Z=360
for x,y in zip(C[::2],C[1::2]):
    a=i[y-T//2:y+T//2,x-T//2:x+T//2]; b=j[int((y-T//2)*k):int((y+T//2)*k),int((x-T//2)*k):int((x+T//2)*k)]; r.append(np.vstack([cv2.resize(a,(Z,Z),interpolation=cv2.INTER_NEAREST),cv2.resize(b,(Z,Z),interpolation=cv2.INTER_AREA if b.shape[0]>Z else cv2.INTER_NEAREST)]))
cv2.imwrite(sys.argv[3],np.hstack(r),[1,95])
