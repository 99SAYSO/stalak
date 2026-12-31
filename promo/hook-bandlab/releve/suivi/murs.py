import cv2,numpy as np,json,sys
from concurrent.futures import ProcessPoolExecutor as P
R=20; g=lambda n: cv2.GaussianBlur(cv2.cvtColor(cv2.imread(f'/tmp/rh/{n:04d}.png'),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.5)
# morceaux du mur sur l'image 20 (x0,y0,x1,y1)
Z=[(30,340,215,430),(285,345,430,430),(560,340,715,430),(560,800,715,985),(585,330,700,365),(232,215,272,420),(486,345,530,430)]
def un(n):
    a=g(R); b=g(n); pts=[]
    for i,(x0,y0,x1,y1) in enumerate(Z):
        t=a[y0:y1,x0:x1]; best=None
        for s in np.arange(.94,1.17,.02):
            w,h=int((x1-x0)*s),int((y1-y0)*s); q=cv2.resize(t,(w,h)); cx,cy=(x0+x1)/2,(y0+y1)/2; X0=max(0,int(cx-w/2-45)); Y0=max(0,int(cy-h/2-45)); z=b[Y0:int(cy+h/2+55),X0:min(720,int(cx+w/2+45))]
            if z.shape[0]<=h or z.shape[1]<=w: continue
            r=cv2.matchTemplate(z,q,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r)
            if best is None or v>best[0]: best=(v,X0+p[0]+w/2,Y0+p[1]+h/2,s)
        if best: pts.append((i,(x0+x1)/2,(y0+y1)/2,best[1],best[2],best[0],best[3]))
    return n,pts
if __name__=='__main__':
    L=list(range(0,81,4))+list(range(538,586,4))
    with P(4) as p: r=list(p.map(un,L))
    for n,pts in r:
        ok=[q for q in pts if q[5]>.8]; 
        if len(ok)>=2:
            A=[];B=[]
            for q in ok: A+= [[q[1],1,0],[q[2],0,1]]; B+=[q[3],q[4]]
            s,*_=np.linalg.lstsq(np.array(A),np.array(B),rcond=None); e=np.abs(np.array(A)@s-B).max()
            print(n,'s %.3f tx %.1f ty %.1f'%tuple(s),'err %.1f'%e,[(q[0],round(q[3]-q[1]),round(q[4]-q[2]),round(q[5],2),round(q[6],2)) for q in pts])
        else: print(n,'?',[(q[0],round(q[3]-q[1]),round(q[4]-q[2]),round(q[5],2)) for q in pts])
