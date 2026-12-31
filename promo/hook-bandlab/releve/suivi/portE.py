import cv2,numpy as np,json,sys; sys.path.insert(0,'/tmp')
from scipy.spatial.transform import Rotation as Ro
T=json.load(open('/tmp/tels.json'))['telE']; D=27.8797; C=np.load('/tmp/corrE.npy'); F=list(range(283,345))
def pose(f):
    m=np.array(T[str(f)]).reshape(4,4).T; R=m[:3,:3]; t=m[:3,3]+R@np.array([.049,-.137,.795]); c=C[f-283]; return Ro.from_euler('XYZ',c[3:]*.01).as_matrix()@R,t+c[:3]*.01
def pr(f,P): R,t=pose(f); W=(R@np.atleast_2d(np.array(P,float)).T).T+t; s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
def dep(im,f,x0,x1,y0,y1,z,e=130):
    w,h=int(round((x1-x0)*e)),int(round((y1-y0)*e)); X,Y=np.meshgrid(x0+(np.arange(w)+.5)/e,y1-(np.arange(h)+.5)/e); p=pr(f,np.stack([X.ravel(),Y.ravel(),np.full(w*h,z)],1)).astype(np.float32).reshape(h,w,2); return cv2.remap(im,p[...,0],p[...,1],cv2.INTER_CUBIC)
if __name__=='__main__':
    G=range(284,345,4)
    def fente(z,ax,a,b,c,e=230):
        R=[]
        for f in G:
            im=cv2.imread('/tmp/rh/%04d.png'%f); o=dep(im,f,a,b,c-.12,c+.12,z,e) if ax=='x' else dep(im,f,c-.12,c+.12,a,b,z,e).transpose(1,0,2)[:,::-1]; R.append(o.mean(0))
        return np.repeat(np.array(R),9,0)
    rows=[]
    for ax,a,b,c,Z in (('x',-4.,-3.4,5.75,(.9,1.,1.1)),('x',3.4,4.,5.75,(.9,1.,1.1)),('y',6.2,6.8,-2.8,(.9,1.,1.1)),('y',4.7,5.3,-2.4,(.9,1.,1.1)),('y',4.7,5.3,2.7,(.9,1.,1.1)),('x',-3.7,-2.9,3.,(.2,.3,.4)),('x',-3.7,-2.9,.5,(.2,.3,.4)),('x',2.9,3.7,3.,(.2,.3,.4)),('x',2.9,3.7,.5,(.2,.3,.4))):
        k=[fente(z,ax,a,b,c,230 if b-a<.7 else 172.5) for z in Z]; w=min(i.shape[1] for i in k); rows.append(np.concatenate([np.pad(i[:,:w],((0,6),(0,8),(0,0)),constant_values=255) for i in k],1))
    w=min(r.shape[1] for r in rows); o=np.vstack([r[:,:w] for r in rows]); o=np.clip(255*(np.clip(o,0,255)/255)**.6,0,255).astype(np.uint8); o=cv2.resize(o,None,fx=3.2,fy=1,interpolation=cv2.INTER_NEAREST); cv2.imwrite('/tmp/v/f3.png',o); print(o.shape)
