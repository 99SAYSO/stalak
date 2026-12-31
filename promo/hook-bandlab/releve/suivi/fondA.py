import cv2,numpy as np
def g(p): im=cv2.imread(p); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.5)
Z=dict(tuile_d=(585,905,715,985),haut=(60,350,420,425),haut_d=(560,350,716,425),ombre=(120,1040,716,1130))
for f in (0,2,4,6,8,10,12,14,16,20,24,30,40,50,70,78):
    a,b=g('/tmp/rh/%04d.png'%f),g('/tmp/im5/%04d.jpg'%f); L=[]
    for n,(x0,y0,x1,y1) in Z.items():
        m=34; A=a[y0:y1,x0:x1]; X0,Y0=max(0,x0-m),y0-m; X1=min(720,x1+m); B=b[Y0:y1+m,X0:X1]; r=cv2.matchTemplate(B,A,cv2.TM_CCOEFF_NORMED); _,v,_,(px,py)=cv2.minMaxLoc(r); L.append('%s dx%+d dy%+d (%.2f)'%(n,px+X0-x0,py+Y0-y0,v))
    print(f,' | '.join(L))
