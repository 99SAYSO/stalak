import sys; sys.path.insert(0,'/tmp'); from pousM import *
x0,z0=-.18,2.7; C=np.array([182.8,107.5,100.4]); dt=1.; th=np.radians(np.arange(0,360,dt)); r=np.arange(.6,10,.2); T,Rr=np.meshgrid(th,r); S={}; AL={}
for f in range(314,323):
    q=P(f,x0+Rr*np.cos(T),z0+Rr*np.sin(T)); m=libre(f,q); o,b=ech(O[f],q),ech(B[f],q); u=C-b; a=((o-b)*u).sum(-1)/(u*u).sum(-1); a=np.where(m,a,np.nan); A=np.nanmean(a,1,keepdims=True); AL[f]=a
    s=np.where((A>.25),a/A-1,np.nan); n=np.isfinite(s).sum(0); S[f]=np.where(n>5,np.nanmean(s,0),np.nan)
F=list(S); print('corrélations'); 
for f in F: print(f,' '.join('%5.2f'%(lambda k: np.corrcoef(S[f][k],S[g][k])[0,1] if k.sum()>30 else np.nan)(np.isfinite(S[f])&np.isfinite(S[g])) for g in F),'écart type %.3f'%np.nanstd(S[f]),'angles',int(np.isfinite(S[f]).sum()))
s=np.nanmean([S[f] for f in (314,315,316,317,318)],0); print('traînées par degré'); print(' '.join('%d:%s'%(i,'.' if np.isnan(v) else '%.2f'%v) for i,v in enumerate(s) if i%3==0))
np.save('/tmp/pousS.npy',s)
# évolution le long du rayon : écart type angulaire par rayon
for f in (315,316,317,318,319): print(f,' '.join('%.2f'%np.nanstd(AL[f][i]-cv2.GaussianBlur(np.nan_to_num(AL[f][i],nan=np.nanmean(AL[f][i])).reshape(1,-1).astype(np.float32),(0,0),12).ravel()) for i in range(0,len(r),3)))
