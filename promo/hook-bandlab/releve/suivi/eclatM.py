# l'éclat de lumière : part de blanc ajoutée au fond, par image (original moins le fond calme), puis profil selon la distance au centre
import cv2,numpy as np,sys,json
seg,L,base,cx,cy=sys.argv[1],[int(v) for v in sys.argv[2].split(',')],sys.argv[3],float(sys.argv[4]),float(sys.argv[5])
z=np.load('/tmp/fd/%s.npz'%base); b=cv2.resize(np.clip(z['mur'][-1 if base!='F3' else 5],0,255).astype(np.float32),(720,1280),interpolation=cv2.INTER_CUBIC)
yy,xx=np.mgrid[0:1280,0:720]; R=np.hypot(xx-cx,yy-cy); T=np.degrees(np.arctan2(yy-cy,xx-cx)); P=[]
for n in L:
    o=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); f=cv2.GaussianBlur(o,(0,0),1.2); B,G,Rr=[f[:,:,c] for c in range(3)]
    a=((f-b)/(255-b)); a=a[:,:,1]*.6+a[:,:,2]*.4 # vert et rouge : le bleu bouge peu
    p=cv2.imread('/tmp/mq/plein/%04d.jpg'%n); v=cv2.imread('/tmp/mq/vide/%04d.jpg'%n)
    if p is None: m=np.zeros((1280,720),bool)
    else: e=(np.abs(p.astype(int)-v).max(2)>9).astype(np.uint8); m=cv2.dilate(cv2.resize(e,(720,1280),interpolation=cv2.INTER_NEAREST),np.ones((15,15),np.uint8))>0
    m|=(Rr>B-4)|(f.min(2)>222)|(yy>990); m[60:360,20:650]|=(cv2.dilate((f.min(2)[60:360,20:650]>205).astype(np.uint8),np.ones((25,25),np.uint8))>0)
    r=[]
    for d in range(40,860,40):
        k=(~m)&(R>=d-20)&(R<d+20); r.append('%3d'%round(100*np.median(a[k])) if k.sum()>150 else ' . ')
    print(n,' '.join(r)); q=np.clip(a*255*2.2,0,255).astype(np.uint8); q[m]=0; P.append(cv2.resize(q,(270,480),interpolation=cv2.INTER_AREA))
print('d  ',' '.join('%3d'%d for d in range(40,860,40))); k=(len(P)+1)//2; P+=[np.zeros_like(P[0])]*(2*k-len(P)); cv2.imwrite('/tmp/v/der/eclat-%s.jpg'%seg,np.vstack([np.hstack(P[:k]),np.hstack(P[k:])]),[1,92])
