import cv2,numpy as np
def disque(f,n):
    im=cv2.imread(f%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); m=(im.astype(int).max(2)<112).astype(np.uint8); m[:, :430]=0; m[:330]=0; m[640:]=0
    k,l,s,c=cv2.connectedComponentsWithStats(m); 
    if k<2: return None
    pts=[]
    for i in range(1,k):
        if s[i,4]>250: cs,_=cv2.findContours((l==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); pts.append(max(cs,key=len)[:,0])
    if not pts: return None
    P=np.vstack(pts).astype(float); rng=np.random.RandomState(0); best=(0,None)
    for _ in range(900):
        a,b,c=P[rng.choice(len(P),3,False)]; A=2*np.array([b-a,c-a]); 
        if abs(np.linalg.det(A))<1e-3: continue
        o=np.linalg.solve(A,[(b**2-a**2).sum(),(c**2-a**2).sum()]); r=np.hypot(*(a-o)); 
        if not 55<r<130: continue
        d=np.abs(np.hypot(*(P-o).T)-r)<1.3; ang=np.unique((np.degrees(np.arctan2(*(P[d]-o).T))//10)).size; 
        if ang*10+d.sum()*.05>best[0]: best=(ang*10+d.sum()*.05,d)
    Q=P[best[1]]; A=np.c_[2*Q,np.ones(len(Q))]; v=np.linalg.lstsq(A,(Q**2).sum(1),rcond=None)[0]; return round(v[0],1),round(v[1],1),round(float(np.sqrt(v[2]+v[0]**2+v[1]**2)),1)
if __name__=='__main__':
    for n in [3,10,20,30,40,50]+list(range(549,586)):
        a,b=disque('/tmp/rh/%04d.png',n),disque('/tmp/im4/%04d.jpg',n)
        print(n,a,b,'écart',None if not a or not b else (round(a[0]-b[0],1),round(a[1]-b[1],1),round(a[2]/b[2],3)))
