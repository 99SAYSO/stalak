import cv2,numpy as np,sys
def ecc(n,box,d='/tmp/im3',mode=cv2.MOTION_AFFINE):
    x0,y0,x1,y1=box; a=cv2.imread(f'/tmp/rh/{n:04d}.png')[y0:y1,x0:x1]; b=cv2.resize(cv2.imread(f'{d}/{n:04d}.jpg'),(720,1280),interpolation=cv2.INTER_AREA)[y0:y1,x0:x1]
    g=lambda i:cv2.GaussianBlur(cv2.resize(i,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).min(2).astype(np.float32),(0,0),4)
    W=np.float32([[1,0,0],[0,1,0]])
    for s in (9,3): c,W=cv2.findTransformECC(g(b),g(a),W,mode,(3,200,1e-6),None,s)
    cx,cy=(x1-x0),(y1-y0); p=W@np.array([cx,cy,1]); return c,W,(p[0]-cx)/2,(p[1]-cy)/2
if __name__=='__main__':
    box=tuple(map(int,sys.argv[2].split(','))); d=sys.argv[3] if len(sys.argv)>3 else '/tmp/im3'
    for n in map(int,sys.argv[1].split(',')):
        try: c,W,dx,dy=ecc(n,box,d); print(f'{n:4d} c {c:.3f} x {W[0,0]:.3f} y {W[1,1]:.3f} k {W[0,1]:+.3f} {W[1,0]:+.3f} d {dx:+.1f} {dy:+.1f}')
        except cv2.error: print(n,'échec')
