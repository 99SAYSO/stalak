# coins et bords d'un téléphone, vus de face et agrandis : coins.py piste image p zl w h dossier sortie [k]
import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
n,f,p,zl,w,h,d,out=sys.argv[1],int(sys.argv[2]),*[float(v) for v in sys.argv[3:7]],sys.argv[7],sys.argv[8]; k=float(sys.argv[9]) if len(sys.argv)>9 else 260
m=pose(n,f); R=[]
Z=[(-w/2-.45,h/2-1.0,-w/2+1.05,h/2+.5),(w/2-1.05,h/2-1.0,w/2+.45,h/2+.5),(-w/2-.45,-h/2-.5,-w/2+1.05,-h/2+1.0),(w/2-1.05,-h/2-.5,w/2+.45,-h/2+1.0)]
for q in ('/tmp/rh/%04d.png'%f,d+'/%04d.jpg'%f):
    i=cv2.imread(q); R.append(np.hstack([vue(i,m,p,zl,*z,k) for z in Z]))
cv2.imwrite(out,np.vstack([R[0],np.full((8,R[0].shape[1],3),255,np.uint8),R[1]]),[1,93])
