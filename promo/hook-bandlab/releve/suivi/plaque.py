# mur du fond des plans A et J : l'original remis à plat (médiane sur le temps), pour comparer au nôtre. Sert de modèle à regarder, pas d'image dans le film.
import cv2,numpy as np,json,sys
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']
def plaque(src,j,L,S=1):
    F,dx,dy,ds=V[j]; X,Y=np.meshgrid(np.arange(864*S)/S-72,np.arange(1536*S)/S-128); P=[]
    for n in L:
        a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; mx=(240+a+e*(X-240)).astype(np.float32); my=(386+b+e*(Y-386)).astype(np.float32); i=cv2.imread(src%n); 
        if i.shape[1]!=720: i=cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA)
        q=i.astype(np.float32); hsv=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); rouge=((hsv[:,:,1]>70)&((hsv[:,:,0]<14)|(hsv[:,:,0]>168))); noir=q.max(2)<70; blanc=np.zeros_like(noir); m=cv2.dilate((rouge|noir).astype(np.uint8),np.ones((9,9)))>0; q[m]=np.nan
        P.append(cv2.remap(q,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(np.nan,)*3))
    return np.nanmedian(np.stack(P),0)
if __name__=='__main__':
    import warnings; warnings.filterwarnings('ignore'); src,suf=sys.argv[1],sys.argv[2]
    A=plaque(src,0,range(4,54,5)); B=plaque(src,0,range(64,81,3)); J=plaque(src,1,range(540,586,5))
    for n,q in (('A',A),('A2',B),('J',J)): np.save(f'/tmp/v/der/plaque-{n}-{suf}.npy',q); cv2.imwrite(f'/tmp/v/der/plaque-{n}-{suf}.png',np.nan_to_num(q,nan=128).clip(0,255).astype(np.uint8))
