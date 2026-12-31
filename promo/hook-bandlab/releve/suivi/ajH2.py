# plan H : téléphone du milieu suivi par ce qui est affiché (modèle : image 470) ; côtés : modèle pris sur eux-mêmes puis calés sur leurs bords
import sys; sys.path.insert(0,'/tmp'); from ajuste import *
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); HH={453+i:np.array(v[:6]) for i,v in enumerate(V['telH']['v'])}; k=150; W,H=5.14,10.45; sift=cv2.SIFT_create(4000,contrastThreshold=.02)
def modele(f,m,W,H,ok=lambda S:np.ones(len(S),bool)):
    src=px(m,[[-W/2,H/2],[W/2,H/2],[W/2,-H/2],[-W/2,-H/2]]); w,h=int(W*k),int(H*k); T0=cv2.warpPerspective(orig(f),cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(src)),(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); kp,d=sift.detectAndCompute(cv2.cvtColor(T0,cv2.COLOR_BGR2GRAY),None); P=np.array([[p.pt[0]/k-W/2,H/2-p.pt[1]/k] for p in kp]); b=ok(px(m,P)); return P[b],d[b]
def une(f,m,P,d0,b,seuil=.72):
    x0,y0,x1,y1=b; im=cv2.resize(orig(f)[y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); kp,d=sift.detectAndCompute(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),None)
    if d is None or len(kp)<20: return None
    q=cv2.BFMatcher().knnMatch(d,d0,k=2); q=[(a.queryIdx,a.trainIdx) for a,b in q if a.distance<seuil*b.distance]
    if len(q)<12: return None
    S=np.array([[kp[i].pt[0]/2+x0,kp[i].pt[1]/2+y0] for i,_ in q]); Q=P[[j for _,j in q]]; M,ok=cv2.findHomography(Q.astype(np.float32),S.astype(np.float32),cv2.RANSAC,2.)
    if M is None or ok.sum()<10: return None
    ok=ok.ravel()>0; z=least_squares(lambda q:(px(q,Q[ok])-S[ok]).ravel(),m,loss='soft_l1',f_scale=.7); return z.x,np.median(np.abs(z.fun)),int(ok.sum())
if __name__=='__main__':
    P,d=modele(470,HH[470],W,H); m=HH[470]; R={}
    for f in range(471,496):
        o=une(f,m if f<474 else R.get(f-1,[*m])[:6],P,d,(0,300,720,1280)); 
        if o is None: print(f,'rien'); continue
        R[f]=[*map(float,o[0]),float(o[1]),o[2]]; print(f,np.round(o[0],3).tolist(),round(float(o[1]),2),o[2],'| avant',np.round(HH[f],3).tolist())
    json.dump(R,open('/tmp/ajH2.json','w'))
