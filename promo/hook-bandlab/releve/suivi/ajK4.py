# téléphone de gauche (K) : même méthode, modèle pris sur le plan K lui-même (image 636, redressé), puis calage absolu sur ses bords
import sys; sys.path.insert(0,'/tmp'); from ajT import *
W,H,R=4.37,8.885,.5; k=160; old=json.load(open('/tmp/ajK.json'))['K0']
def masqueK(S): x,y=S[:,0],S[:,1]; return ((x>148)&(x<572)&(y>498)&(y<918))|(x<2)|(x>717)
# 1. calage absolu : rotation et x communs, bords sur toutes les images calmes
F=list(range(606,649,3)); G={f:g(f) for f in F}; P,N=points(W,H,R,(40,20)); n=len(F)
s=np.array([-4.04,-.05,.37,.15,*[old[str(f)][1] for f in F],*[old[str(f)][2]+.2 for f in F]]); pose=lambda s,i:np.array([s[0],s[4+i],s[4+n+i],s[1],s[2],s[3]])
for port in (6,5,4,3,2.5,2.5):
    O=[]
    for i,f in enumerate(F):
        S,t,h,ok=cherche(G[f],pose(s,i),P,N,port,'trait'); ok=ok&(h>10)&~masqueK(S); O.append((S[ok],t[ok],P[ok]))
    def r(q): return np.concatenate([((px(pose(q,i),p)-S)*t).sum(1) for i,(S,t,p) in enumerate(O)]+[np.diff(q[4:4+n],2)*60,np.diff(q[4+n:],2)*15])
    z=least_squares(r,s,loss='soft_l1',f_scale=.6); s=z.x; e=np.concatenate([((px(pose(s,i),p)-S)*t).sum(1) for i,(S,t,p) in enumerate(O)]); print('port',port,'constantes',np.round(s[:4],3),'écart',np.round(np.median(np.abs(e)),2),'points',len(e),'bons',int((np.abs(e)<1.2).sum()))
print('y',np.round(s[4:4+n],3)); print('z',np.round(s[4+n:],3))
# 2. modèle redressé à l'image 636, points suivis sur toutes les autres
m0=pose(s,F.index(636)); src=px(m0,[[-W/2,H/2],[W/2,H/2],[W/2,-H/2],[-W/2,-H/2]]); w,h=int(W*k),int(H*k); T0=cv2.warpPerspective(orig(636),cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(src)),(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
sift=cv2.SIFT_create(4000,contrastThreshold=.02); kp0,d0=sift.detectAndCompute(cv2.cvtColor(T0,cv2.COLOR_BGR2GRAY),None); P0=np.array([[p.pt[0]/k-W/2,H/2-p.pt[1]/k] for p in kp0]); A=px(m0,P0); bon=~masqueK(A)&(A[:,0]>4); idx=np.where(bon)[0]; d1=d0[idx]; P1=P0[idx]; print('points',len(idx))
L={}; m=m0
def une(f,m):
    im=cv2.resize(orig(f)[400:1010,0:330],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); kp,d=sift.detectAndCompute(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),None)
    if d is None or len(kp)<20: return None
    q=cv2.BFMatcher().knnMatch(d,d1,k=2); q=[(a.queryIdx,a.trainIdx) for a,b in q if a.distance<.75*b.distance]
    if len(q)<12: return None
    S=np.array([[kp[i].pt[0]/2,kp[i].pt[1]/2+400] for i,_ in q]); Q=P1[[j for _,j in q]]; M,ok=cv2.findHomography(Q.astype(np.float32),S.astype(np.float32),cv2.RANSAC,2.)
    if M is None or ok.sum()<10: return None
    ok=ok.ravel()>0; z=least_squares(lambda q:(px(q,Q[ok])-S[ok]).ravel(),m,loss='soft_l1',f_scale=.7); return z.x,np.median(np.abs(z.fun)),int(ok.sum())
for ns in (range(636,649),range(635,592,-1)):
    m=m0
    for f in ns:
        o=une(f,m)
        if o is None: print(f,'rien'); continue
        m=o[0]; L[f]=[*map(float,m),float(o[1]),o[2]]
for f in sorted(L): 
    if f%4==0 or f<607: print(f,np.round(L[f][:6],3).tolist(),round(L[f][6],2),L[f][7])
json.dump(L,open('/tmp/ajK0.json','w'))
