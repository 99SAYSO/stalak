# pose du téléphone de droite (K) d'après ce qui est affiché dessus : le même écran que le téléphone du plan H, vu de face
import sys; sys.path.insert(0,'/tmp'); from ajuste import *
def vueM(f,k=160): # écran du plan H redressé avec la nouvelle pose ; unités du téléphone H (5.14 x 10.45 au milieu du filet)
    m=HH[f]; w,h=5.3,10.7; src=px(m,[[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]]); M=cv2.getPerspectiveTransform(np.float32([[0,0],[w*k,0],[w*k,h*k],[0,h*k]]),np.float32(src)); return cv2.warpPerspective(orig(f),M,(int(w*k),int(h*k)),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); HH={453+i:np.array(v[:6]) for i,v in enumerate(V['telH']['v'])}; k=160; T0=vueM(470); sift=cv2.SIFT_create(4000,contrastThreshold=.02)
g0=cv2.cvtColor(T0,cv2.COLOR_BGR2GRAY); kp0,d0=sift.detectAndCompute(g0,None); P0=np.array([[p.pt[0]/k-2.65,5.35-p.pt[1]/k] for p in kp0])*(4.37/5.14); W,H=4.37,10.45*4.37/5.14; print('points du modèle',len(kp0),'hauteur',round(H,3))
def une(f,m,boite):
    x0,y0,x1,y1=boite; im=cv2.resize(orig(f)[y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); kp,d=sift.detectAndCompute(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),None)
    if d is None or len(kp)<20: return None
    q=cv2.BFMatcher().knnMatch(d,d0,k=2); L=[(a.queryIdx,a.trainIdx) for a,b in q if a.distance<.75*b.distance]
    if len(L)<12: return None
    S=np.array([[kp[i].pt[0]/2+x0,kp[i].pt[1]/2+y0] for i,_ in L]); P=P0[[j for _,j in L]]; M,ok=cv2.findHomography(P.astype(np.float32),S.astype(np.float32),cv2.RANSAC,2.)
    if M is None or ok.sum()<10: return None
    ok=ok.ravel()>0; r=lambda q:(px(q,P[ok])-S[ok]).ravel(); best=None
    for m0 in ([m] if m is not None else [])+[[3.9,-1.2,-4.5,-.05,-.4,-.17],[3.9,-1.2,-4.5,-.05,.4,-.17]]:
        z=least_squares(r,m0,loss='soft_l1',f_scale=.7)
        if best is None or z.cost<best.cost: best=z
    return best.x,np.median(np.abs(r(best.x))),int(ok.sum())
if __name__=='__main__':
    R={}; m=None
    for f in range(596,649):
        o=une(f,m,(440,400,720,1010))
        if o is None: print(f,'rien'); continue
        m=o[0]; R[f]=[*map(float,m),float(o[1]),o[2]]
        if f%3==0 or f<606: print(f,np.round(m,3).tolist(),round(float(o[1]),2),o[2])
    json.dump(R,open('/tmp/ajK1.json','w'))
    Im=[]
    for f in (606,624,645):
        im=cv2.resize(orig(f),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); q=[]; Ra=.5
        for (x,y,a0) in ((W/2-Ra,H/2-Ra,0),(-W/2+Ra,H/2-Ra,90),(-W/2+Ra,-H/2+Ra,180),(W/2-Ra,-H/2+Ra,270)): q+=[(x+Ra*np.cos(np.radians(a0+t)),y+Ra*np.sin(np.radians(a0+t))) for t in range(0,91,10)]
        cv2.polylines(im,[np.round(px(R[f][:6],q)*16).astype(np.int32)],True,(0,255,0),1,cv2.LINE_AA,3); Im.append(im[840:2020,840:])
    cv2.imwrite('/tmp/v/der/k.jpg',np.hstack(Im),[1,90])
