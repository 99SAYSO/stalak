# couleurs lues dans la vue de face : coulR.py piste image p zl u0 v0 u1 v1 pxu "x,y x,y ..." (px de la vue) [dossier]
import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
n,f=sys.argv[1],int(sys.argv[2]); a=[float(v) for v in sys.argv[3:10]]; d='/tmp/rh/%04d.png'%f if len(sys.argv)<14 else sys.argv[13]+'/%04d.jpg'%f
q=vue(cv2.imread(d),pose(n,f),*a); xs=[int(v) for v in sys.argv[10].split(',')]; ys=[int(v) for v in sys.argv[11].split(',')]; print('      ',' '.join('%6d'%x for x in xs))
for y in ys: print('%5d '%y,' '.join('%02x%02x%02x'%tuple(int(v) for v in np.median(q[max(0,y-2):y+3,max(0,x-2):x+3].reshape(-1,3),0)[::-1]) for x in xs))
