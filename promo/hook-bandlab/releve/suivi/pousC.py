import sys; sys.path.insert(0,'/tmp'); from pousM import *
yy,xx=np.mgrid[0:1280,0:720].astype(np.float32); C={}
for f in (314,315,316,317,318):
    d=(O[f]-B[f])[:,:,1]; d=cv2.GaussianBlur(d,(0,0),1.6); d=d-cv2.GaussianBlur(d,(0,0),14); gx=cv2.Sobel(d,cv2.CV_32F,1,0); gy=cv2.Sobel(d,cv2.CV_32F,0,1)
    q=np.stack([xx,yy],-1); m=libre(f,q)&(yy>1140)&~((xx>195)&(xx<515)&(yy<1230)); m&=~(((xx>85)&(xx<150))|((xx>540)&(xx<610))) # hors reflets des poteaux
    m=cv2.erode(m.astype(np.uint8),np.ones((9,9)))>0
    g=np.hypot(gx,gy); w=g*m; nx,ny=gx/(g+1e-6),gy/(g+1e-6); c=np.array([344.,1231.]); W=w.copy()
    for it in range(30):
        r=nx*(xx-c[0])+ny*(yy-c[1]); d0=np.hypot(xx-c[0],yy-c[1])+20; ww=w/(d0**2)/(1+(r/d0/.12)**2); A=np.array([[(ww*nx*nx).sum(),(ww*nx*ny).sum()],[(ww*nx*ny).sum(),(ww*ny*ny).sum()]]); b=np.array([(ww*nx*(nx*xx+ny*yy)).sum(),(ww*ny*(nx*xx+ny*yy)).sum()]); c=np.linalg.solve(A,b)
    # retour dans le plan du sol
    best=min((float(np.hypot(*(P(f,np.array([x]),np.array([z]))[0]-c))),round(float(x),2),round(float(z),2)) for x in np.arange(-1.5,1.5,.05) for z in np.arange(-6,6,.1)); print(f,'centre image',c.round(1),'sol',best)
