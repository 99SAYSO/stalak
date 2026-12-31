# moyenne redressée d'un téléphone : moyT.py nom de a k -> /tmp/moy/nom.png (médiane), marge .5
import sys,os; sys.path.insert(0,'/tmp'); from telu import *
n,a,b,k=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]); w,h,z=DIM[n]; os.makedirs('/tmp/moy',exist_ok=True); nom=sys.argv[5] if len(sys.argv)>5 else n
F=[f for f in range(a,b+1) if str(f) in T[n]]; F=F[::max(1,len(F)//15)]
S=np.stack([vue(orig(f),n,f,z,-w/2-.5,-h/2-.5,w/2+.5,h/2+.5,k) for f in F]); m=np.median(S,0).astype(np.uint8); cv2.imwrite('/tmp/moy/%s.png'%nom,m); print(nom,len(F),m.shape)
