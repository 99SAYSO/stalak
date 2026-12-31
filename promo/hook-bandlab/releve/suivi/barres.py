# reflet de la barre des calendriers, relevé sur chaque image (grille 16 x 4), lissé dans le temps -> assets/barres.json
import cv2,numpy as np,json,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
NX,NY=16,4; X0,X1,Y0,Y1=44,902,57,139; out={}
for n,a,b in (('calD',235,282),('calI',496,537)):
    F=list(range(a,b+1)); T=np.zeros((len(F),NY,NX,3))
    for k,f in enumerate(F):
        q=vue(cv2.imread('/tmp/rh/%04d.png'%f),pose(n,f),.35,.12,-4.3,-4.5,4.3,5.4,110)[:,:,::-1]
        for j in range(NY):
            for i in range(NX):
                x=int(X0+(i+.5)/NX*(X1-X0)); y=int(Y0+(j+.5)/NY*(Y1-Y0)); T[k,j,i]=np.median(q[y-3:y+4,x-6:x+7].reshape(-1,3),0)
    t=np.linspace(-1,1,len(F)); S=np.zeros_like(T)
    for j in range(NY):
        for i in range(NX):
            w=np.array([not(j>=1 and ((n=='calD' and (240<=f<=246 or 248<=f<=253)) or (n=='calI' and (499<=f<=509)))) for f in F]); w0=w.copy()
            for _ in range(6): # courbe douce, en écartant les images où une page passe devant
                c=[np.polyfit(t[w],T[w,j,i,k],5 if w.sum()>20 else 3) for k in range(3)]; P=np.stack([np.polyval(q,t) for q in c],1); e=np.abs(P-T[:,j,i]).max(1); w=w0&(e<max(6,2.2*np.median(e[w])))
            S[:,j,i]=P
    S=S.clip(0,255)
    if n=='calI': R,G,B=S[...,0].copy(),S[...,1].copy(),S[...,2].copy(); S=np.stack([G,.86*R+.3*G,1.02*B],-1).clip(0,255)
    K=list(range(0,len(F),3)); out[n]={'a':a,'p':3,'v':[[int(round(v)) for v in S[k].reshape(-1)] for k in K]}
    print(n,len(K)); im=np.vstack([cv2.resize(S[k].astype(np.uint8)[:,:,::-1],(960,60),interpolation=cv2.INTER_CUBIC) for k in K]); cv2.imwrite('/tmp/v/der/barre_%s.png'%n,im)
json.dump(out,open('/home/user/stalak/promo/hook-bandlab/assets/barres.json','w'),separators=(',',':'))
