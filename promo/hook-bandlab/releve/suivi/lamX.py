# lamX.py : couleur moyenne du rideau (entre deux hauteurs) le long de sa largeur : lui et nous
import sys; sys.path.insert(0,'/tmp'); from lamesE import *
X=np.linspace(-2.9,2.9,15)
def ligne(im,f,y0,y1):
    o=0; Y=np.linspace(y0,y1,24)
    for y in Y: p=pr(f,np.stack([X,np.full(X.size,y),np.zeros(X.size)],1)).astype(np.float32); o=o+cv2.remap(im,p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0]/Y.size
    return o[:,::-1]
if __name__=='__main__':
    d=sys.argv[1]
    for f,y0,y1 in ((302,4.2,4.88),(304,3.6,4.28),(306,2.6,3.28),(306,1.4,2.08),(308,2.6,3.28),(308,1.,1.68),(310,2.6,3.28),(310,0.,.68)):
        a=cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32),(0,0),1); b=cv2.GaussianBlur(cv2.resize(cv2.imread(d+'/%04d.jpg'%f).astype(np.float32),(720,1280),interpolation=cv2.INTER_AREA),(0,0),1)
        print(f,y0,'x   ',' '.join('%11.2f'%v for v in X)); print('     lui ',' '.join('%11s'%('%d,%d,%d'%tuple(v)) for v in ligne(a,f,y0,y1))); print('     nous',' '.join('%11s'%('%d,%d,%d'%tuple(v)) for v in ligne(b,f,y0,y1)))
