# même mesure pour l'éclat du plan F, masques par couleur (notre propre éclat gênait) ; angle : force des rayons
import cv2,numpy as np
z1=np.load('/tmp/fd/F1.npz'); z3=np.load('/tmp/fd/F3.npz'); g=lambda q:cv2.resize(np.clip(q,0,255).astype(np.float32),(720,1280),interpolation=cv2.INTER_CUBIC)
b1=g(z1['mur'][list(z1['F']).index(373)]); b3=g(z3['mur'][-1]); cx,cy=365,735; yy,xx=np.mgrid[0:1280,0:720]; R=np.hypot(xx-cx,yy-cy)
print('d  ',' '.join('%3d'%d for d in range(240,860,40)))
for n in range(376,394):
    b=b1+(b3-b1)*min(1,max(0,(n-373)/20)); o=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); f=cv2.GaussianBlur(o,(0,0),1.2); B,G,Rr=[f[:,:,c] for c in range(3)]
    a=((f-b)/(255-b)); a=a[:,:,1]*.6+a[:,:,2]*.4; m=(Rr>B-4)|(f.min(2)>150)|(G>Rr)|(B<150)|(yy>985)|(G<14)|(Rr<70); m=cv2.dilate(m.astype(np.uint8),np.ones((13,13),np.uint8))>0; m[60:200,20:650]=1; r=[]
    m|=(np.abs(xx-370)<230)&(np.abs(yy-735)<245)
    for d in range(240,860,40):
        k=(~m)&(R>=d-20)&(R<d+20); r.append('%3d'%round(100*np.median(a[k])) if k.sum()>150 else ' . ')
    print(n,' '.join(r))
