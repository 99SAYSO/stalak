import cv2,numpy as np,sys
# contour extérieur de l'icône rouge : taille et décalage à appliquer au nôtre
def plein(im,box):
    x0,y0,x1,y1=box; im=im[y0:y1,x0:x1].astype(np.int16); m=((im[...,2]-im[...,1])>70).astype(np.uint8)
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=cv2.contourArea); o=np.zeros(m.shape,np.uint8); cv2.drawContours(o,[c],-1,255,-1); return cv2.GaussianBlur(o.astype(np.float32),(0,0),3),cv2.boundingRect(c)
for n in map(int,sys.argv[1].split(',')):
    box=tuple(map(int,sys.argv[2].split(','))); d=sys.argv[3] if len(sys.argv)>3 else '/tmp/im3'
    A,ra=plein(cv2.imread(f'/tmp/rh/{n:04d}.png'),box); B,rb=plein(cv2.resize(cv2.imread(f'{d}/{n:04d}.jpg'),(720,1280),interpolation=cv2.INTER_AREA),box)
    W=np.float32([[1,0,0],[0,1,0]]); c,W=cv2.findTransformECC(B,A,W,cv2.MOTION_AFFINE,(3,200,1e-6),None,5); cx,cy=rb[0]+rb[2]/2,rb[1]+rb[3]/2; p=W@np.array([cx,cy,1])
    print(f'{n:4d} corr {c:.4f} taille x {W[0,0]:.4f} y {W[1,1]:.4f} cis {W[0,1]:+.4f} {W[1,0]:+.4f} décalage {p[0]-cx:+.1f} {p[1]-cy:+.1f}   boîtes {ra} {rb}')
