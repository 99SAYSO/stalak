import cv2,numpy as np
# bords gauche, haut et bas de l'icône rouge du plan B (l'original puis le nôtre), au demi-pixel
def m(im): im=im.astype(np.float32); return im[...,2]-im[...,1]
def front(v,seuil):
    i=np.argmax(v>seuil); 
    if i==0: return 0.
    a,b=v[i-1],v[i]; return i-1+(seuil-a)/(b-a+1e-6)
for n in (86,92,98,104,110,116,122,124,130,136,142,148,154,158,162):
    L=[]
    for f in (f'/tmp/rh/{n:04d}.png',f'/tmp/im3/{n:04d}.jpg'):
        im=cv2.imread(f); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); r=cv2.GaussianBlur(m(im),(0,0),1); s=135
        g=[front(r[y,:300],s) for y in range(500,600,10)]; h=[front(r[380:560,x],s)+380 for x in range(130,200,10)]; b=[760-front(r[560:760,x][::-1],s) for x in range(130,200,10)]
        L.append((np.median(g),np.median(h),np.median(b)))
    o,p=L; print(n,'original gauche %.1f haut %.1f bas %.1f hauteur %.1f'%(*o,o[2]-o[1]),'| nôtre %.1f %.1f %.1f hauteur %.1f'%(*p,p[2]-p[1]),'| écart %.1f %.1f %.1f'%tuple(np.subtract(p,o)))
