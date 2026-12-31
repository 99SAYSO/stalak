import cv2,numpy as np,json,sys
F={}
def fr(n):
    if n not in F: F[n]=cv2.imread(f'rh/{n:04d}.png')
    return F[n]
def hom(src,dst): return cv2.findHomography(np.array(src,float),np.array(dst,float),0)[0]
def proj(H,p): return cv2.perspectiveTransform(np.array(p,float).reshape(-1,1,2),H)[:,0]
CAP=(990,1070) # bande de légende incrustée
def gris(im): return cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY))
class Mod:
    def __init__(s,n,quad,ar,h=600,cap=True):
        s.w,s.h=int(h*ar),h; s.C=np.array([[0,0],[s.w,0],[s.w,h],[0,h]],float); s.H=hom(s.C,quad)
        s.t=s.warp(n,s.H); m=np.full((h,s.w),255,np.uint8); m[:int(h*.01)]=0
        if cap:
            M=np.zeros((1280,720),np.uint8); M[CAP[0]:CAP[1],40:630]=255; m[cv2.warpPerspective(M,s.H,(s.w,h),flags=cv2.WARP_INVERSE_MAP)>0]=0
        s.p=cv2.goodFeaturesToTrack(s.t,500,.008,6,mask=m)
    def warp(s,n,H): return gris(cv2.warpPerspective(fr(n),H,(s.w,s.h),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR))
    def cale(s,n,H,it=5):
        inl=0;H=H.copy()
        for i in range(it):
            g=s.warp(n,H); q,st,e=cv2.calcOpticalFlowPyrLK(s.t,g,s.p,None,winSize=(31,31) if i<3 else (21,21),maxLevel=4 if i<2 else 2)
            b,st2,_=cv2.calcOpticalFlowPyrLK(g,s.t,q,None,winSize=(31,31) if i<3 else (21,21),maxLevel=4 if i<2 else 2)
            ok=(st[:,0]>0)&(st2[:,0]>0)&(np.linalg.norm((b-s.p)[:,0],axis=1)<1.5)
            if ok.sum()<8: return H,0,99
            D,mk=cv2.findHomography(s.p[ok],q[ok],cv2.RANSAC,2.5)
            if D is None: return H,0,99
            inl=int(mk.sum()); H=H@D
        r=np.linalg.norm(proj(D,s.p[ok][mk[:,0]>0])-q[ok][mk[:,0]>0][:,0],axis=1).mean()
        return H,inl,r
    def suis(s,n0,H0,fin,minl=14):
        out={};H=H0;prev=None;pas=1 if fin>=n0 else -1
        for n in range(n0,fin+pas,pas):
            g=H if prev is None else H@np.linalg.inv(prev)@H if False else H
            K,i,r=s.cale(n,g)
            if i<minl:
                print('  perdu',n,i); break
            q=proj(K,s.C)
            if prev is not None and np.abs(q-proj(H,s.C)).max()>170: print('  saut',n); break
            prev=H;H=K; out[n]=(q,i,r)
        return out
