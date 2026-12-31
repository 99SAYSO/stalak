import cv2,numpy as np,sys
np.set_printoptions(precision=4,suppress=True)
def blanc(im): return cv2.GaussianBlur(im.min(2).astype(np.float32),(0,0),1.6)
def ecc(n,box,dossier='/tmp/im3'):
    a=cv2.imread(f'/tmp/rh/{n:04d}.png'); b=cv2.resize(cv2.imread(f'{dossier}/{n:04d}.jpg'),(720,1280),interpolation=cv2.INTER_AREA)
    x0,y0,x1,y1=box; A=blanc(a)[y0:y1,x0:x1]; B=blanc(b)[y0:y1,x0:x1]
    W=np.float32([[1,0,0],[0,1,0]]); c,W=cv2.findTransformECC(B,A,W,cv2.MOTION_AFFINE,(3,200,1e-6),None,5)
    # W : point du nôtre -> point de l'original
    cx,cy=(x1-x0)/2,(y1-y0)/2; p=W@np.array([cx,cy,1]); return c,W[0,0],W[1,1],W[0,1],W[1,0],p[0]-cx,p[1]-cy
if __name__=='__main__':
    for n in map(int,sys.argv[1].split(',')):
        c,sx,sy,k1,k2,dx,dy=ecc(n,tuple(map(int,sys.argv[2].split(','))))
        print(f'{n:4d} corr {c:.4f}  taille x {sx:.4f} y {sy:.4f}  cisaillement {k1:+.4f} {k2:+.4f}  décalage au centre {dx:+.1f} {dy:+.1f}')
