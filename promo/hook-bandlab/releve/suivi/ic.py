# carré rouge de l'icône : 4 bords -> coins -> pose
import cv2,numpy as np,sys
cr=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
def quad(im):
    b,g,r=[im[...,i].astype(int) for i in range(3)]
    m=((r>150)&(g<70)&(b<75)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)))
    c=max(cv2.findContours(m,0,2)[0],key=cv2.contourArea); c=cv2.convexHull(c)[:,0].astype(float)
    # points denses du contour convexe
    P=[]; 
    for a,bb in zip(c,np.roll(c,-1,0)):
        n=max(1,int(np.hypot(*(bb-a))//2)); P+= [a+(bb-a)*k/n for k in range(n)]
    P=np.array(P); o=P.mean(0); box=cv2.boxPoints(cv2.minAreaRect(c.astype(np.float32)))
    # orienter: angle dans [-45,45]
    i=np.argmin(box.sum(1)); box=np.roll(box,-i,0)
    if cr(box[1]-box[0],box[2]-box[1])<0: box=box[[0,3,2,1]]
    L=[]
    for k in range(4):
        a,bb=box[k],box[(k+1)%4]; d=(bb-a)/np.linalg.norm(bb-a); ln=np.linalg.norm(bb-a); s=(P-a)@d/ln; e=abs(cr(d,P-a))
        q=P[(s>.3)&(s<.7)&(e<ln*.12)]; vx,vy,x,y=cv2.fitLine(q.astype(np.float32),cv2.DIST_HUBER,0,.01,.01)[:,0]; L.append(np.cross([x,y,1],[x+vx,y+vy,1]))
    Q=[]
    for k in range(4): p=np.cross(L[k-1],L[k]); Q.append(p[:2]/p[2])
    return np.array(Q)
if __name__=='__main__':
    R=range(0,81,4)
    Qs={n:quad(cv2.imread(f'rh/{n:04d}.png')) for n in R}
    ob=np.array([[-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0]],float)
    for fov in (15,20,25,28,32,36,40,45,50,60):
        f=640/np.tan(np.radians(fov/2)); K=np.array([[f,0,360],[0,f,640],[0,0,1]]); E=[]
        for n,q in Qs.items():
            ok,rv,tv,er=cv2.solvePnPGeneric(ob,q,K,None,flags=cv2.SOLVEPNP_IPPE); E.append(er.min())
        print(fov,round(np.mean(E),3),round(np.max(E),3))
    for n,q in Qs.items(): print(n,q.round(1).tolist())
