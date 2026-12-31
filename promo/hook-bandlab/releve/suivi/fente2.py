import cv2,numpy as np,sys; sys.path.insert(0,'/tmp'); from fente import *
F=list(range(284,345,4)); 
def ligne(z,ax,a,b,c,n=300):
    R=[]
    for f in F:
        im=cv2.imread('/tmp/rh/%04d.png'%f); o=[]
        for d in np.linspace(-.12,.12,5):
            u=np.linspace(a,b,n); P=np.stack([u,np.full(n,c+d),np.full(n,z)],1) if ax=='x' else np.stack([np.full(n,c+d),u,np.full(n,z)],1); p=proj(f,P).astype(np.float32); o.append(cv2.remap(im,p[None,:,0],p[None,:,1],cv2.INTER_CUBIC)[0])
        R.append(np.mean(np.array(o,float),0))
    return np.repeat(np.array(R),10,0)
Z=(.6,.9,1.0,1.1); rows=[]
for ax,a,b,c in (('x',-4.,-3.4,5.75),('x',3.4,4.,5.75),('y',6.2,6.8,-2.8),('y',6.2,6.8,2.9),('y',4.7,5.3,-2.4),('y',4.7,5.3,2.7)):
    rows.append(np.concatenate([np.pad(ligne(z,ax,a,b,c),((0,8),(0,8),(0,0)),constant_values=255) for z in Z],1))
o=np.vstack(rows); o=np.clip(255*(o/255)**.6,0,255).astype(np.uint8); o=cv2.resize(o,None,fx=1.5,fy=1.2,interpolation=cv2.INTER_NEAREST); cv2.imwrite('/tmp/v/f2.png',o); print(o.shape)
