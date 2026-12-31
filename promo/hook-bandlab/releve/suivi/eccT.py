import cv2,numpy as np,sys
# téléphone du plan B : les étiquettes rangées servent de repère (même place dans les deux versions)
def tags(im):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H,S,V=h[...,0],h[...,1],h[...,2]
    m=((V>120)&(S>60)&(H>12)&(H<165)); return cv2.GaussianBlur(cv2.morphologyEx(m.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((23,23),np.uint8)).astype(np.float32),(0,0),2.5)
d=sys.argv[2] if len(sys.argv)>2 else '/tmp/im3'
for n in map(int,sys.argv[1].split(',')):
    a=cv2.imread(f'/tmp/rh/{n:04d}.png'); b=cv2.resize(cv2.imread(f'{d}/{n:04d}.jpg'),(720,1280),interpolation=cv2.INTER_AREA); x0,y0,x1,y1=290,540,660,1060
    A,B=tags(a)[y0:y1,x0:x1],tags(b)[y0:y1,x0:x1]; W=np.float32([[1,0,0],[0,1,0]])
    try: c,W=cv2.findTransformECC(B,A,W,cv2.MOTION_AFFINE,(3,120,1e-5),None,5)
    except cv2.error: print(n,'échec'); continue
    cx,cy=(x1-x0)/2,(y1-y0)/2; p=W@np.array([cx,cy,1]); print(f'{n:4d} c {c:.3f} x {W[0,0]:.3f} y {W[1,1]:.3f} rotation {(W[1,0]-W[0,1])/2:+.3f} cis {(W[1,0]+W[0,1])/2:+.3f} d {p[0]-cx:+.1f} {p[1]-cy:+.1f}')
