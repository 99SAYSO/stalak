# bords du téléphone du plan E : mesurés sur l'original, comparés à la pose actuelle (E) et à celle du portique (portE)
import sys; sys.path.insert(0,'/tmp'); import numpy as np,cv2,json
from portE import pose,F,D; from scipy.spatial.transform import Rotation as Ro
T=json.load(open('/tmp/tels.json'))['telE']
def proj(W): s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
def tel(f): m=np.array(T[str(f)]).reshape(4,4).T; return m[:3,:3],m[:3,3]
def telP(f): R,t=pose(f); return R,t+R@np.array([-.049,.137,-.795])
W2,H2=4.71/2,9.52/2; Z=.246
B=[('g',(-W2,y,Z),(1,0)) for y in (-3.6,-2.4,-1.2,0,1.2,2.4,3.4)]+[('d',(W2,y,Z),(1,0)) for y in (-3.6,-2.4,-1.2,0,1.2,2.4,3.4)]+[('b',(x,-H2,Z),(0,1)) for x in (-1.6,-.8,0,.8,1.6)]+[('h',(x,H2,Z),(0,1)) for x in (-1.6,1.6)]
im={f:cv2.imread('/tmp/rh/%04d.png'%f).astype(float) for f in range(284,313,2)}; nous={f:cv2.resize(cv2.imread('/tmp/im5/%04d.jpg'%f),(720,1280),interpolation=cv2.INTER_AREA).astype(float) for f in im}
def filet(a,p,d,n=9): # position du filet clair le long de d, autour de p
    u=np.arange(-n,n+.01,.25); q=(np.array(p)[None]+u[:,None]*np.array(d,float)[None]).astype(np.float32); o=np.array([0,1.]) if d[0] else np.array([1.,0]); v=sum(cv2.remap(a.astype(np.float32),q[None,:,0]+float(k*o[0]),q[None,:,1]+float(k*o[1]),1)[0].min(1) for k in range(-3,4))/7
    g=v-np.minimum(np.roll(v,14),np.roll(v,-14)); g[:14]=0; g[-14:]=0; i=int(g.argmax()); 
    if g[i]<25: return np.nan
    k=slice(max(0,i-5),i+6); w=np.clip(g[k]-g[i]*.35,0,None); return float((u[k]*w).sum()/w.sum())
if __name__=='__main__':
    np.set_printoptions(precision=1,suppress=True,linewidth=200)
    for f in im:
        R,t=tel(f); P=np.array([b[1] for b in B]); p=proj(P@R.T+t); R2,t2=telP(f); p2=proj(P@R2.T+t2)
        a=np.array([filet(im[f],p[i],b[2]) for i,b in enumerate(B)]); n=np.array([filet(nous[f],p[i],b[2]) for i,b in enumerate(B)]); e=np.array([(p2[i]-p[i])@np.array(b[2]) for i,b in enumerate(B)])
        for c in 'gdbh': k=[i for i,b in enumerate(B) if b[0]==c]; print(f,c,'lui-nous',(a-n)[k],' portE-E',e[k])
