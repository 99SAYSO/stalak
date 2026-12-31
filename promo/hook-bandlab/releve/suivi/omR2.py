import sys,json; sys.path.insert(0,'/tmp'); from lamesE import *
o=cv2.imread('/home/user/stalak/promo/hook-bandlab/assets/rideau-ombre.png',-1).astype(np.float32); print('image',o.shape, 'canaux moyens',o.reshape(-1,o.shape[2]).mean(0).round(1))
H,W=o.shape[:2]; al=o[:,:,3]/255 if o.shape[2]==4 else None; print('alpha max',al.max(), 'couleur au centre',o[int((5.6-3.7)*100*H/1020),int((320+60)*W/640)])
X=np.arange(-2.2,2.95,.05)
def bas(f): 
    b=np.interp(f,[296,297,298,299,300],[5.4985,5.4035,5.2185,4.9735,4.6735]) if f<300 else 6.2247-.0214*(f-291.461)**2 if f<312 else np.interp(f,[312,313.05,314,315,316,317,318,319,320,321,322,323,326,332,344],[-2.812,-3.74,-3.7525,-3.6765,-3.6645,-3.7,-3.757,-3.8135,-3.8675,-3.8675,-3.8515,-3.8455,-3.8655,-3.8725,-3.8695]); return b-.6735
def bande(im,f,y): p=pr(f,np.stack([X,np.full(X.size,y),np.zeros(X.size)],1)).astype(np.float32); return cv2.remap(im,p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0][:,::-1]
def mod(y,dx,dy): # notre rideau : base et ombre
    u=((320+(X-dx)*100)*W/640-.5).astype(np.float32); v=np.full(X.size,((5.6-(y-dy))*100)*H/1020-.5,np.float32); q=cv2.remap(o,u[None],v[None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0]; a=q[:,3:]/255; return (np.array([133,123,133.])*(1-a)+q[:,2::-1]*a)
res={}
for f in list(range(304,320))+[322,324,326,328,330,334,338,342,344]:
    im=cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32),(0,0),.8); L=[]
    for i in range(16):
        y=bas(f)+.709+(i+.5)*.6843+.02
        if 2.0<y<4.8: L.append((y,np.mean([bande(im,f,y+d) for d in (-.06,0,.06)],0)))
    sR=np.interp(f,[304,305,306,307,308,309,310,311,312],[.8,1.25,1.6,1.8,2.0,2.2,2.4,2.6,3.2])
    ic=(np.array([q for _,q in L])[:,:,0]>170) # icône devant
    best=None
    for dx in np.arange(-.3,.42,.02):
        for dy in np.arange(-.3,.32,.05):
            e=0;n=0
            for y,q in L:
                m=(X<sR)&~cv2.dilate((q[:,0]>165).astype(np.uint8),np.ones(7)).astype(bool).ravel(); g=(q[:,1]-mod(y,dx,dy)[:,1])[m]; 
                if m.sum()>20: g=g-np.median(g[:15]) if 0 else g; e+=np.clip(g**2,0,900).sum(); n+=m.sum()
            e/=max(n,1)
            if best is None or e<best[0]: best=(e,dx,dy)
    e0=[ (q[:,1]-mod(y,0,0)[:,1]) for y,q in L]; res[f]=best; print(f,len(L),'dx %.2f dy %.2f erreur %.1f'%(best[1],best[2],best[0]**.5))
