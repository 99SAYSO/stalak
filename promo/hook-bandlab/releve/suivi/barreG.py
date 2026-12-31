import cv2,numpy as np
def pic(f,n,xs):
    im=cv2.imread(f%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); g=im.astype(np.float32).max(2); out=[]
    for a,b in xs:
        v=g[330:1130,a:b].mean(1); v=v-cv2.GaussianBlur(v[:,None],(0,0),25)[:,0]
        if a<488: v[985-330-6:1062-330+8]=-99
        i=int(v.argmax()); out.append((i+330,round(float(v[i]),0)))
    return out
for n in range(400,424):
    X=((546,560),(174,188)); o=pic('/tmp/rh/%04d.png',n,X); p=pic('/tmp/im3/%04d.jpg',n,X); print(n,'original d,g',o,'nôtre',p)
