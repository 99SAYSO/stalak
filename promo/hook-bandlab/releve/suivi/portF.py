# portF.py : faces avant du portique (poutre, poteaux) relevées sur l'original, sans lumière qui passe ; assets/portique-*.png
import sys; sys.path.insert(0,'/tmp'); import cv2,numpy as np,json,os
from portE import pr,pose,D,F,dep; from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import gaussian_filter1d as gf
ICI='/home/user/stalak/promo/hook-bandlab/assets/'; IM={f:cv2.imread('/tmp/rh/%04d.png'%f) for f in F}
def masque(f): # pancarte (blanc et rouge vif) et note noire du bas
    M=np.zeros((1280,720),np.uint8); M[978:1092,38:650]=1
    if f>=319:
        i=IM[f].astype(int); b=((i.min(2)>165)|((i[...,2]>185)&(i[...,1]<60))).astype(np.uint8); b[:560]=0; n,l,s,c=cv2.connectedComponentsWithStats(cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)))
        if n>1: j=1+int(np.argmax(s[1:,4])); pts=np.argwhere(l==j)[:,::-1].astype(np.int32); cv2.fillConvexPoly(M,cv2.convexHull(pts),1)
        M=cv2.dilate(M,np.ones((13,13),np.uint8))
    return M
MA={f:masque(f) for f in F}
def carte(f,x0,x1,y0,y1,z,e):
    c=dep(IM[f],f,x0,x1,y0,y1,z,e).astype(np.float32); w,h=c.shape[1],c.shape[0]; X,Y=np.meshgrid(x0+(np.arange(w)+.5)/e,y1-(np.arange(h)+.5)/e); p=pr(f,np.stack([X.ravel(),Y.ravel(),np.full(w*h,z)],1)).reshape(h,w,2); m=MA[f][np.clip(p[...,1].round().astype(int),0,1279),np.clip(p[...,0].round().astype(int),0,719)]; c[m>0]=np.nan; return c
if __name__=='__main__':
    for nom,x0,x1,FF in (('PG',-3.72,-2.96,list(range(285,300))),('PD',2.94,3.68,list(range(313,345)))):
        c=np.nanmedian(np.array([carte(f,x0,x1,-4.9,4.9,.3,100) for f in FF]),0); h,w,_=c.shape
        ok=(~np.isnan(c[...,0])).astype(np.float32); d=np.nan_to_num(c); s=22; a=gf(d,s,axis=0)/np.maximum(gf(ok,s,axis=0),1e-3)[...,None]; a[gf(ok,s,axis=0)<.02]=np.nan
        for i in range(w):
            for k in range(3): v=a[:,i,k]; g=~np.isnan(v); a[:,i,k]=np.interp(np.arange(h),np.arange(h)[g],v[g])
        cv2.imwrite('/tmp/v/%s-brut.png'%nom,np.hstack([d,np.full((h,6,3),255.),a]).clip(0,255).astype(np.uint8)); np.save('/tmp/%s.npy'%nom,a); print(nom,a.shape)
        for y in (4.5,3.5,2.5,1,-1,-3): print(y,' '.join('%02x%02x%02x'%tuple(int(v) for v in a[int((4.9-y)*100),i][::-1]) for i in range(0,w,3)))
    A=np.nanmedian(np.array([carte(f,-4,4,4.7,6.7,1.,130) for f in range(293,311)]),0); B=np.nanmedian(np.array([carte(f,-4,4,4.7,6.7,1.,130) for f in range(314,337)]),0); m=A.shape[1]//2; P=np.concatenate([A[:,:m],B[:,m:]],1); np.save('/tmp/PO.npy',P); cv2.imwrite('/tmp/v/PO-brut.png',np.clip(255*(P/255)**.6,0,255).astype(np.uint8)); print(P.shape)
