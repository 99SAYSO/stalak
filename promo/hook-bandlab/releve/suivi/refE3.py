# refE3.py : couleur du reflet du plan E en fonction de ce qui est reflété (échantillons nets, loin des bords)
import sys; sys.path.insert(0,'/tmp'); from refE2 import *; from scipy.optimize import least_squares
q=(-4.8188,-.0918,.0043)
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
S=[]
for f in FF[:-1]+[320,324,328,332,336,340,344]:
    R,t=pose(f)
    if f<315: X,Y=np.meshgrid(np.linspace(-2.1,2.1,60),np.linspace(-4.6,-1.6,70)); Q=np.stack([X.ravel()-.049,Y.ravel()+.137,np.full(X.size,-.547)],1)
    else: X,Y=np.meshgrid(np.linspace(-2.9,2.9,60),np.linspace(-4.65,-3.,40)); Q=np.stack([X.ravel(),Y.ravel(),np.full(X.size,0.)],1)
    W=Q@R.T+t; a=cv2.imread('/tmp/im5/%04d.jpg'%f).astype(np.float32); b=cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32); p=proj(W).astype(np.float32)*1.5; N,d=plan(f,q); r=proj(refl2(W,N,d)).astype(np.float32); ok=(r[:,1]>1100)&(r[:,1]<1272)&(r[:,0]>4)&(r[:,0]<715)
    ga=cv2.blur(a,(19,19)); va=np.sqrt(np.maximum(cv2.blur(a*a,(31,31))-cv2.blur(a,(31,31))**2,0)).max(2); gb=cv2.blur(b,(5,5)); va=cv2.remap(va,p[None,:,0],p[None,:,1],1)[0]; ca=cv2.remap(ga,p[None,:,0],p[None,:,1],1)[0]; cb=cv2.remap(gb,r[None,:,0],r[None,:,1],1)[0]; haut=(r[:,1]-p[:,1]/1.5)
    k=ok&(va<14); S+= [(f,h,*x[::-1],*y[::-1]) for h,x,y in zip(haut[k],ca[k],cb[k])]
S=np.array(S); print(S.shape); np.save('/tmp/refE3.npy',S)
# groupes de couleurs proches
K=(S[:,2:5]//40).astype(int); u,inv,n=np.unique(K,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel()
for i in np.argsort(-n)[:14]: s=S[inv==i]; print(n[i],'source',np.median(s[:,2:5],0).round(),'reflet',np.median(s[:,5:8],0).round(),'écart-type',s[:,5:8].std(0).round(1),'distance',s[:,1].min().round(),s[:,1].max().round(),'images',sorted(set(s[:,0].astype(int)))[:12])
