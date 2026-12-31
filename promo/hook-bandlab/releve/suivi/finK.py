import cv2,numpy as np,sys
def L(f,n):
    im=cv2.imread(f%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); g=im.astype(np.float32); return cv2.GaussianBlur(g[:,:,2] if 'rh' in f else cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.6)
def suite(f,ref,ns,box):
    x0,y0,x1,y1=box; R=L(f,ref); m=np.zeros(R.shape,np.uint8); m[y0:y1,x0:x1]=255; M=np.eye(2,3,dtype=np.float32); out={}
    for n in ns:
        try:
            cc,M=cv2.findTransformECC(R,L(f,n),M,cv2.MOTION_AFFINE,(3,300,1e-7),m,5)
            c=M@np.array([(x0+x1)/2,(y0+y1)/2,1]); out[n]=(round(float(np.hypot(M[0,0],M[1,0])),4),round(float(np.hypot(M[0,1],M[1,1])),4),round(float(c[0]-(x0+x1)/2),1),round(float(c[1]-(y0+y1)/2),1),round(float(np.arctan2(M[1,0],M[0,0])),4),round(float(cc),3))
        except cv2.error as e: out[n]=None; break
    return out
if __name__=='__main__':
    ns=list(range(609,592,-1)); a=suite('/tmp/rh/%04d.png',610,ns,(205,540,520,860)); b=suite('/tmp/fin3/%04d.jpg',610,ns,(205,540,520,860))
    for n in ns: print(n,'eux sx,sy,dx,dy,rot,cc',a.get(n),'nous',b.get(n))
