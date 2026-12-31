# fente.py : coupe horizontale du portique, image par image, ramenée dans le repère du portique, à une profondeur donnée
import cv2,numpy as np,json,sys
T=json.load(open('/tmp/tels.json'))['telE']; D=27.8797
def proj(f,P):
    m=np.array(T[str(f)]).reshape(4,4).T; P=np.atleast_2d(np.array(P,float))+[.049,-.137,.795]; W=(m[:3,:3]@P.T).T+m[:3,3]; s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
def coupe(im,f,x0,x1,y,z,n=300,ny=9,dy=.3):
    X=np.linspace(x0,x1,n); o=[]
    for yy in np.linspace(y-dy,y+dy,ny):
        p=proj(f,np.stack([X,np.full(n,yy),np.full(n,z)],1)).astype(np.float32); o.append(cv2.remap(im,p[None,:,0],p[None,:,1],cv2.INTER_CUBIC)[0])
    return np.mean(np.array(o,float),0)
if __name__=='__main__':
    x0,x1,y=[float(v) for v in sys.argv[1:4]]; Z=[float(v) for v in sys.argv[4].split(',')]; F=list(range(284,345,4)); C=[]
    for z in Z: C.append(np.repeat(np.array([coupe(cv2.imread('/tmp/rh/%04d.png'%f),f,x0,x1,y,z) for f in F]),14,0))
    o=np.concatenate([np.pad(c,((0,0),(0,8,),(0,0)),constant_values=255) for c in C],1); o=np.clip(255*(o/255)**.6,0,255).astype(np.uint8); o=cv2.resize(o,None,fx=1.5,fy=1.5,interpolation=cv2.INTER_NEAREST); cv2.imwrite(sys.argv[5],o); print(o.shape)
