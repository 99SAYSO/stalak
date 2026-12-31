import cv2,numpy as np,sys; sys.path.insert(0,'/tmp'); from fente import *
def face(im,f,x0,x1,y0,y1,z,e=130):
    w,h=int((x1-x0)*e),int((y1-y0)*e); X,Y=np.meshgrid(np.linspace(x0,x1,w),np.linspace(y1,y0,h)); p=proj(f,np.stack([X.ravel(),Y.ravel(),np.full(w*h,z)],1)).astype(np.float32).reshape(h,w,2); return cv2.remap(im,p[...,0],p[...,1],cv2.INTER_CUBIC)
if __name__=='__main__':
    R=[]
    for f in (300,316,332,344):
        im=cv2.imread('/tmp/rh/%04d.png'%f); o=face(im,f,-4,4,4.5,6.7,1.0); o=np.clip(255*(o/255.)**.6,0,255).astype(np.uint8); cv2.putText(o,str(f),(430,60),0,1,(0,255,255),2); R.append(o)
    cv2.imwrite('/tmp/v/poutre.png',np.vstack(R)); print(R[0].shape)
