# force des rayons selon l'angle : rapport entre la part de blanc et sa médiane à même distance, réuni sur plusieurs images des deux éclats
import cv2,numpy as np,json
g=lambda q:cv2.resize(np.clip(q,0,255).astype(np.float32),(720,1280),interpolation=cv2.INTER_CUBIC)
z=np.load('/tmp/fd/K3.npz'); bK=g(z['mur'][0]); z1=np.load('/tmp/fd/F1.npz'); z3=np.load('/tmp/fd/F3.npz'); bF=(g(z1['mur'][4])+g(z3['mur'][-1]))/2
yy,xx=np.mgrid[0:1280,0:720]; N=240; S=np.zeros(N); W=np.zeros(N); V={}
for n,b,cx,cy,bas,p in [(588,bK,362,714,1150,1),(589,bK,362,713,1140,1),(590,bK,361,712,1134,1),(591,bK,361,711,1128,.6),(380,bF,365,735,1140,.8),(381,bF,365,735,1138,1),(382,bF,365,735,1136,1),(383,bF,365,735,1136,.8)]:
    o=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); f=cv2.GaussianBlur(o,(0,0),1.0); B,G,Rr=[f[:,:,c] for c in range(3)]; R=np.hypot(xx-cx,yy-cy); T=np.degrees(np.arctan2(yy-cy,xx-cx))
    a=(f-b)/(255-b); a=a[:,:,1]*.7+a[:,:,2]*.3; q=(f.max(2)-f.min(2)); m=(Rr>B-6)|(f.min(2)>205)|(G>Rr)|(B<150)|(G<24)|(yy>992); m=cv2.dilate(m.astype(np.uint8),np.ones((13,13),np.uint8))>0; m[60:320 if n>500 else 200,20:650]=1
    m|=(np.abs(xx-cx)<(190 if n>500 else 215))&(np.abs(yy-cy)<(190 if n>500 else 235))
    s=np.zeros(N); w=np.zeros(N)
    for d in range(200,640,24):
        k=(~m)&(R>=d-12)&(R<d+12)&(a>.05)&(a<.75)
        if k.sum()<400: continue
        i=((T[k]+180)/360*N).astype(int)%N; md=np.median(a[k]); c=np.bincount(i,minlength=N).astype(float); v=np.bincount(i,weights=a[k]/md,minlength=N); s+=v; w+=c
    V[n]=np.where(w>25,s/np.maximum(w,1),np.nan); S+=p*np.where(w>25,V[n],0)*np.minimum(w,150); W+=p*np.where(w>25,np.minimum(w,150),0)
t=np.where(W>40,S/np.maximum(W,1e-6),np.nan); print('angles vus',np.isfinite(t).sum(),'/',N)
for a,b in ((589,590),(589,382),(588,589),(381,382)):
    k=np.isfinite(V[a])&np.isfinite(V[b]); print(a,b,'ressemblance %.2f'%np.corrcoef(V[a][k],V[b][k])[0,1],k.sum())
print(' '.join('%.2f'%v if np.isfinite(v) else '.' for v in t)); np.save('/tmp/rayons.npy',t)
print('--- harmoniques')
th=(np.arange(N)+.5)/N*2*np.pi-np.pi
def spectre(v,ok):
    r=[]
    for k in range(3,60):
        A=np.stack([np.cos(k*th[ok]),np.sin(k*th[ok]),np.ones(ok.sum()),np.cos(th[ok]),np.sin(th[ok])],1); c,_,_,_=np.linalg.lstsq(A,v[ok],rcond=None); r.append((np.hypot(c[0],c[1]),k,np.degrees(np.arctan2(-c[1],c[0]))))
    return sorted(r)[::-1][:6]
for n in V:
    v=V[n]; ok=np.isfinite(v)&(v<1.25)&(v>.75); ok[190:212]=False; print(n,ok.sum(),' '.join('%d:%.3f(%.0f)'%(k,a,p) for a,k,p in spectre(v,ok)))
print('--- ajustement commun')
for ks in ((13,14,30,31),(14,31),(13,14,15,30,31,32)):
    for n in V:
        v=V[n]; ok=np.isfinite(v)&(v<1.25)&(v>.75); ok[190:212]=False; A=[np.ones(ok.sum())]
        for k in list(range(1,6))+list(ks): A+= [np.cos(k*th[ok]),np.sin(k*th[ok])]
        A=np.stack(A,1); c=np.linalg.solve(A.T@A+.5*np.eye(A.shape[1]),A.T@v[ok]); c=c[11:].reshape(-1,2); r=v[ok]-A@np.linalg.solve(A.T@A+.5*np.eye(A.shape[1]),A.T@v[ok])
        print(n,'écart %.3f sur %.3f'%(r.std(),v[ok].std()),' '.join('%d:%.3f(%.0f)'%(k,np.hypot(*q),np.degrees(np.arctan2(-q[1],q[0]))) for k,q in zip(ks,c)))
