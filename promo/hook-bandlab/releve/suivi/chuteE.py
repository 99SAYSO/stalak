# chuteE.py : hauteur de la barre rouge du rideau, image par image, dans le repère du portique
import sys; sys.path.insert(0,'/tmp'); from lamesE import *
np.set_printoptions(precision=3,suppress=True,linewidth=220); out={}
for f in range(290,345):
    im=cv2.imread('/tmp/rh/%04d.png'%f); H=[];B=[]
    for x in (-2.4,-1.6,-.9,0.,.9,1.6,2.4):
        Y,o=profil(im,f,x,0.,-5.,5.,100,.12); g=cv2.GaussianBlur(o[:,1].reshape(-1,1),(1,5),0).ravel(); r=o[:,2]; rg=r-g
        # barre : zone où r-g est forte et g faible
        m=(rg>95)&(g<62); k=np.nonzero(m)[0]
        if len(k)<12: continue
        # plus grand bloc
        s=np.split(k,np.nonzero(np.diff(k)>3)[0]+1); 
        s=[q for q in s if Y[q[0]]<4.9 and 25<len(q)<130 and (g[max(0,q[0]-25):q[0]-8].mean()>70 if q[0]>30 else False)]
        if not s: continue
        q=s[-1] if f>318 else s[0]; H.append(Y[q[0]]); B.append(Y[q[-1]])
    if H: out[f]=(np.median(H),np.median(B)); print(f,'haut %.3f'%np.median(H),'(%.2f)'%(max(H)-min(H)),'bas %.3f'%np.median(B),'(%.2f)'%(max(B)-min(B)),len(H))
