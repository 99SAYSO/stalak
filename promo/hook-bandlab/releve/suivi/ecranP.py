# ecranP.py : l'écran du téléphone du plan E déplié (toile 620 x 1280) avec la pose du portique ; lui et nous
import sys; sys.path.insert(0,'/tmp'); import numpy as np,cv2
from portE import pose,D; from scipy.spatial.transform import Rotation as Ro
OF=np.array([-.011,.1152,-.9627]); RT=Ro.from_euler('XYZ',[-.0118,.0056,.0003]).as_matrix(); SX,SY=4.796/4.71,9.588/9.52; W,H,Z=4.71-.09,9.52-.09,.248
def deplie(im,f,k=1.5,e=2):
    w,h=620*e,1280*e; X,Y=np.meshgrid((np.arange(w)+.5)/w*W-W/2,H/2-(np.arange(h)+.5)/h*H); P=np.stack([X.ravel()*SX,Y.ravel()*SY,np.full(w*h,Z)],1)@RT.T+OF; R,t=pose(f); Q=P@R.T+t; s=D/(D-Q[:,2]); p=np.stack([(540+Q[:,0]*100*s)/1.5*k-.5,(960-Q[:,1]*100*s)/1.5*k-.5],1).astype(np.float32).reshape(h,w,2); return cv2.remap(im,p[...,0],p[...,1],cv2.INTER_CUBIC)
def lui(f,e=2): return deplie(cv2.imread('/tmp/rh/%04d.png'%f),f,1.,e)
def nous(f,d='/tmp/n6',e=2): return deplie(cv2.GaussianBlur(cv2.imread('%s/%04d.jpg'%(d,f)),(0,0),.6),f,1.5,e)
if __name__=='__main__':
    a=np.median(np.stack([lui(f) for f in (296,298,300,302)]),0).astype(np.uint8); b=nous(300); cv2.imwrite('/tmp/v/ecL.png',a); cv2.imwrite('/tmp/v/ecN.png',b); c=lui(284); cv2.imwrite('/tmp/v/ecL284.png',c)
    y0,y1=120,1240; o=np.hstack([a[y0:y1],np.full((y1-y0,8,3),255,np.uint8),b[y0:y1]]); cv2.imwrite('/tmp/v/ecLN1.png',cv2.resize(o,None,fx=.78,fy=.78,interpolation=cv2.INTER_AREA)); print(o.shape)
