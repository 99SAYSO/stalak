import cv2,numpy as np
a=lambda f:cv2.imread('/tmp/rh/%04d.png'%f); b=lambda f:cv2.resize(cv2.imread('/tmp/n7/%04d.jpg'%f),(720,1280),interpolation=cv2.INTER_AREA)
for f in (287,295):
    A,B=a(f),b(f)
    for n,(x0,y0,x1,y1) in dict(haut_ecran=(250,520,330,528),sous_titre=(250,570,400,576),poutre_g=(200,450,240,470),poutre_d=(470,450,530,470),icone=(300,520,420,528),mur_g=(170,560,190,580)).items():
        print(f,n,A[y0:y1,x0:x1].reshape(-1,3).mean(0)[::-1].round(),B[y0:y1,x0:x1].reshape(-1,3).mean(0)[::-1].round())
    for x in (200,250,440,470,490): print(f,'colonne x',x,'lui',[tuple(int(v) for v in A[y,x][::-1]) for y in range(484,522,3)]); print('            nous',[tuple(int(v) for v in B[y,x][::-1]) for y in range(484,522,3)])
