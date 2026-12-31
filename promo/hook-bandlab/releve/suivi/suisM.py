# suit la main de l'original : par rapport à l'image 30, déplacement, taille et rotation, image par image
import cv2,numpy as np,json,sys
from scipy.optimize import least_squares
S=np.array([(513,500),(516,484),(524,470),(534,462),(546,459),(560,462),(575,469),(588,479),(598,496),(610,522),(620,544),(632,537),(645,535),(660,538),(668,532),(682,522),(697,519),(710,523),(719,529),(719,781),(703,785),(688,786),(672,783),(660,778),(650,770),(636,757),(620,749),(600,739),(580,729),(565,722),(553,715),(543,708),(533,700),(526,690),(521,675),(520,663),(524,651),(533,640),(546,634),(560,633),(571,632),(560,609),(542,574),(531,550)],float)
A=cv2.imread('/tmp/rh/0030.png').astype(np.float32).mean(2); m=np.zeros(A.shape,np.uint8); cv2.fillPoly(m,[np.round(S).astype(np.int32)],255); m=cv2.dilate(m,np.ones((3,3))); m[:,718:]=0
gr=np.hypot(cv2.Sobel(A,cv2.CV_32F,1,0),cv2.Sobel(A,cv2.CV_32F,0,1)); Y,X=np.where((m>0)&(cv2.dilate(gr,np.ones((5,5)))>40)); 
k=np.random.default_rng(0).permutation(len(X))[:5000]; X,Y=X[k].astype(np.float32),Y[k].astype(np.float32); C=(590.,620.)
def va(p,x,y): dx,dy,s,r=p; c,q=np.cos(r)*s,np.sin(r)*s; return c*(x-C[0])-q*(y-C[1])+C[0]+dx,q*(x-C[0])+c*(y-C[1])+C[1]+dy
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['main']
def suit(n,p0,fl=0.):
    B=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32).mean(2); best=None
    for sg in (4,2,.8):
        a=cv2.GaussianBlur(A,(0,0),sg); b=cv2.GaussianBlur(B,(0,0),sg); ref=a[Y.astype(int),X.astype(int)]
        def f(p):
            q=(p[0],p[1],1+p[2]/100,p[3]/50); x,y=va(q,X,Y); v=cv2.remap(b,x.astype(np.float32)[None],y.astype(np.float32)[None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)[0]; ok=(x<717)&(y>2); return np.where(ok,v-ref,6.)/20
        if best is None:
            c=[]
            for dx in (-8,0,8):
                for dy in (-14,-7,0,7,14):
                    p=np.array([p0[0]+dx,p0[1]+dy,p0[2],p0[3]]); c.append((float(np.minimum(np.abs(f(p)),2).sum()),tuple(p)))
            p=np.array(min(c)[1])
        z=least_squares(f,p,loss='soft_l1',f_scale=.5,max_nfev=25,diff_step=[1e-3,1e-3,1e-2,1e-2],x_scale=[1,1,1,1]); p=z.x; best=z
    r=f(p); return p,float(np.median(np.abs(r))*20)
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2]); pas=1 if b>a else -1; out=[]; p=np.zeros(4); o=V[0] if a<300 else V[1]; v0=V[0]['v'][30]
    for n in range(a,b,pas):
        t=o['v'][min(len(o['v'])-1,n-o['a'])]; g=np.array([t[0]-v0[0],t[1]-v0[1],p[2],p[3]]); q,e=suit(n,g); p=q; out.append([n,*[round(float(z),2) for z in (q[0],q[1])],round(1+q[2]/100,4),round(float(np.degrees(q[3]/50)),2),round(e,1)])
    json.dump(out,open(f'/tmp/main-{a}.json','w')); print(*out,sep='\n')
