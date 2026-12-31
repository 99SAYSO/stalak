# chaque icône du mur, redressée et moyennée : modèle pour choisir couleurs, bords et flou
import cv2,numpy as np,json,sys,warnings; warnings.filterwarnings('ignore')
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']
C={'r1c1':(122,312),'r1c2':(380,312),'r1c3':(636,312),'r2c1':(118,592),'r2c3':(636,590),'r3c1':(118,872),'r3c3':(636,870),'r1c0':(-136,312),'r2c0':(-140,592),'r3c0':(-140,872),'r1c4':(894,312)}
def ph(r,c): return 1.13+2.1*(c-1+r-1)
S=2; R=140
def une(src,nom,L):
    r,c=int(nom[1]),int(nom[3]); P=[]
    for n in L:
        i=cv2.imread(src%n); i=i if i.shape[1]==720 else cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA); i=i.astype(np.float32); ro=cv2.dilate((((i[:,:,2]-i[:,:,1])>45)|(i.max(2)<70)).astype(np.uint8),np.ones((11,11)))>0; i[ro]=np.nan
        F,dx,dy,ds=V[0 if n<200 else 1]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; an=np.radians(2.55*np.sin(21*n/30+ph(r,c))) if src.startswith('/tmp/rh') else 0; X,Y=np.meshgrid(np.arange(-R,R,1/S),np.arange(-R,R,1/S)); x=C[nom][0]+np.cos(an)*X-np.sin(an)*Y; y=C[nom][1]+np.sin(an)*X+np.cos(an)*Y
        P.append(cv2.remap(i,(240+a+e*(x-240)).astype(np.float32),(386+b+e*(y-386)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(np.nan,)*3))
    return np.nanmedian(np.stack(P),0)
if __name__=='__main__':
    src,suf=sys.argv[1],sys.argv[2]
    for nom in sys.argv[3].split(','):
        L=list(range(64,81,2)) if nom in('r1c3','r2c3','r3c3') else list(range(0,81,4))+list(range(538,586,4)) if nom in ('r1c1','r1c2') else list(range(0,14,2)) if nom.endswith('c0') else list(range(538,548)) if nom.endswith('c4') else list(range(0,50,4))+list(range(538,586,6))
        q=une(src,nom,L); np.save(f'/tmp/v/der/ic-{nom}-{suf}.npy',q)
