import sys; sys.path.insert(0,'/tmp'); from cadres import *
import cadres
cadres.note=lambda f:[(45,992,443,75)]
VOL=json.load(open(ICI+'vol.json'))['B']
def caches(f,p): # étiquettes en vol (place relevée) et couleurs vives des étiquettes posées
    h,w=1280,720; M=np.zeros((h,w),np.uint8)
    for o in VOL:
        i=f-o['a']
        if 0<=i<len(o['v']): x,y,L,q=o['v'][i][:4]; b=cv2.boxPoints(((float(x),float(y)),(float(L)*1.07+7,float(L)*.26*1.1+7),float(-q))); cv2.fillPoly(M,[np.int32(np.round(b))],1); b=cv2.boxPoints(((float(x),float(y)),(float(L)*1.07+7,float(L)*.26*1.1+7),float(q))); cv2.fillPoly(M,[np.int32(np.round(b))],1)
    im=orig(f).astype(int); mx,mn=im.max(2),im.min(2); viv=((mx>118)&((mx-mn)>.34*mx)&~((im[...,2]>im[...,1]*2.2)&(im[...,2]>im[...,0]*1.9))).astype(np.uint8); M|=cv2.dilate(viv,np.ones((7,7),np.uint8))
    x=np.clip(p[...,0].round().astype(int),0,w-1); y=np.clip(p[...,1].round().astype(int),0,h-1); return M[y,x]>0
dim=(4.74,9.58,.50); off,prof=.21,.34; F=range(81,163); C,O,VU=[],[],[]
for f in F: c,ok,vu,nt=tuile('telB',f,*dim,off,prof,caches); C.append(c); O.append(ok); VU.append(vu)
C=np.array(C); O=np.array(O); VU=np.array(VU); C2,fa=remplit(C,O,VU,40); C2=np.array([bouche(C2[i],fa[i],None) for i in range(len(F))])
T=np.concatenate(list(C2),0).round().clip(0,255).astype(np.uint8); cv2.imwrite(ICI+'cadres/B.png',T); J=json.load(open(ICI+'cadres.json')); J['B']=dict(a=81,n=len(F),anneau=nt,lignes=C2.shape[1],w=dim[0],h=dim[1],r=dim[2],off=off,prof=prof); json.dump(J,open(ICI+'cadres.json','w')); print(T.shape,nt,'jamais vus',round(1-fa[0].mean(),3))
L=[]
for f in (82,90,100,110,120,135,150,160):
    i=f-81; b=C[i].copy(); b[~O[i]]=(0,120,0); a=np.vstack([b.astype(np.uint8),np.full((1,236,3),255,np.uint8),C2[i].astype(np.uint8),np.full((2,236,3),(0,255,255),np.uint8)]); L.append(cv2.resize(a,None,fx=7,fy=5,interpolation=cv2.INTER_NEAREST))
cv2.imwrite('/tmp/v/cadres-B.jpg',np.vstack(L),[1,91]); print(np.vstack(L).shape)
