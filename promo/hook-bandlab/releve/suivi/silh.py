import cv2,numpy as np,sys
# compare les silhouettes (objet sombre sur fond clair) : taille, inclinaison et place, le nôtre vers l'original
def masque(im,mode):
    f=im.astype(np.float32)
    if mode=='sombre': m=f.max(2)<115
    elif mode=='clair': m=f.min(2)>150
    m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=np.zeros(m.shape,np.uint8)
    c=[k for k in c if cv2.contourArea(k)>6000]; cv2.drawContours(o,c,-1,255,-1); return cv2.GaussianBlur(o.astype(np.float32),(0,0),3)
if __name__=='__main__':
    d=sys.argv[4] if len(sys.argv)>4 else '/tmp/im3'; x0,y0,x1,y1=map(int,sys.argv[3].split(','))
    for n in map(int,sys.argv[1].split(',')):
        a=cv2.imread(f'/tmp/rh/{n:04d}.png'); b=cv2.resize(cv2.imread(f'{d}/{n:04d}.jpg'),(720,1280),interpolation=cv2.INTER_AREA); A,B=[masque(i[y0:y1,x0:x1],sys.argv[2]) for i in (a,b)]; W=np.float32([[1,0,0],[0,1,0]])
        try: c,W=cv2.findTransformECC(B,A,W,cv2.MOTION_AFFINE,(3,150,1e-6),None,5)
        except cv2.error: print(n,'échec'); continue
        ys,xs=np.nonzero(B>128); cx,cy=xs.mean(),ys.mean(); p=W@np.array([cx,cy,1]); print(f'{n:4d} c {c:.3f} x {W[0,0]:.3f} y {W[1,1]:.3f} rotation {(W[1,0]-W[0,1])/2:+.3f} cis {(W[1,0]+W[0,1])/2:+.3f} d {p[0]-cx:+.1f} {p[1]-cy:+.1f}')
