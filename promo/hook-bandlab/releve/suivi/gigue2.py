import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]; sys.path.insert(0,'/tmp')
import cv2,numpy as np,json
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']; S=2
def plat(n,j,z):
    F,dx,dy,ds=V[j]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; x0,y0,x1,y1=z; X,Y=np.meshgrid(np.arange(x0,x1,1/S),np.arange(y0,y1,1/S)); i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); ro=cv2.dilate(((i[:,:,2]-i[:,:,1])>60).astype(np.uint8),np.ones((15,15)))>0; i=i.mean(2); i[ro]=0; return cv2.remap(i,(240+a+e*(X-240)).astype(np.float32),(386+b+e*(Y-386)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
def suivre(z,j,ref,L,centre):
    # rotation autour du centre de l'icône, suivie d'image en image
    R0=plat(ref,j,z); R=cv2.GaussianBlur(R0,(0,0),2); W=np.eye(2,3,dtype=np.float32); o=[]
    for n in L:
        P0=plat(n,j,z); P=cv2.GaussianBlur(P0,(0,0),2); m=((P0>60)&(R0>60)).astype(np.uint8)*255; m=cv2.erode(m,np.ones((9,9))); best=None
        for M0 in (W,np.eye(2,3,dtype=np.float32)):
            try: cc,M=cv2.findTransformECC(R,P,M0.copy(),cv2.MOTION_EUCLIDEAN,(3,120,1e-6),m,3)
            except cv2.error: continue
            if best is None or cc>best[0]: best=(cc,M)
        if best is None: continue
        cc,M=best; W=M; an=float(np.degrees(np.arctan2(M[1,0],M[0,0]))); c=np.array([(centre[0]-z[0])*S,(centre[1]-z[1])*S,1]); d=(M@c-c[:2])/S; o.append((n,an,float(d[0]),float(d[1]),float(cc)))
    return np.array(o)
def sinus(o,fmin=1.,fmax=14.):
    t=o[:,0]/30; best=None
    for f in np.arange(fmin,fmax,.01):
        A=np.stack([np.sin(2*np.pi*f*t),np.cos(2*np.pi*f*t),np.ones_like(t)],1); q,*_=np.linalg.lstsq(A,o[:,1],rcond=None); r=float(((A@q-o[:,1])**2).mean())
        if best is None or r<best[0]: best=(r,f,float(np.hypot(q[0],q[1])),float(np.arctan2(q[1],q[0])),float(q[2]))
    return best
if __name__=='__main__':
    k=sys.argv[1]; Z={'i1':((6,340,240,436),(122,312)),'i2':((262,340,500,436),(380,312)),'i3':((522,340,745,398),(636,312)),'i2b':((262,340,440,436),(380,312))}; z,c=Z[k]; j=int(sys.argv[2]); ref=int(sys.argv[3]); a,b=int(sys.argv[4]),int(sys.argv[5]); o=suivre(z,j,ref,range(a,b),c); o=o[o[:,4]>.8]
    print(k,'plan','AJ'[j],' '.join(f'{int(q[0])}:{q[1]:.1f}' for q in o)); 
    if len(o)>8: r=sinus(o); print('   sinus : fréquence %.2f Hz, amplitude %.2f°, phase %.2f, milieu %.2f°, reste %.2f°'%(r[1],r[2],r[3],r[4],r[0]**.5)); r=sinus(o,.5,7.6); print('   sous 7,6 Hz : %.2f Hz, %.2f°, phase %.2f, milieu %.2f°, reste %.2f°'%(r[1],r[2],r[3],r[4],r[0]**.5)); print('   place du centre : x %.1f à %.1f, y %.1f à %.1f'%(*np.percentile(o[:,2],[5,95]),*np.percentile(o[:,3],[5,95])))
