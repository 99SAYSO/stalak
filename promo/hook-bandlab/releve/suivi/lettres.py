# boîte de chaque lettre jaune de l'original, image par image (px de 720)
import cv2,numpy as np
for f in range(474,497):
    i=cv2.imread('/tmp/rh/%04d.png'%f).astype(int); b,g,r=i[...,0],i[...,1],i[...,2]; m=((r>170)&(g>155)&(b<90)&(r-b>110)).astype(np.uint8); m[:, :]=m; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(m)
    L=[(int(x),int(y),int(x+w),int(y+h),int(a)) for x,y,w,h,a in s[1:] if a>900]; L.sort(); print(f,L)
i=cv2.imread('/tmp/rh/0490.png'); print('jaune face',[i[y,x][::-1].tolist() for x,y in ((95,1000),(95,1090),(250,900),(420,1090),(560,1090))])
