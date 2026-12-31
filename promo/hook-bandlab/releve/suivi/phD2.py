import sys; sys.path.insert(0,'/tmp')
from phD import *
from scipy.ndimage import gaussian_filter1d
new=np.load('newD.npy'); a0=235
z=new.copy()
for i in (0,1,2):
    z[8:19,i]=gaussian_filter1d(new[:,i],1.2,mode='nearest')[8:19] if i<2 else gaussian_filter1d(new[:19,i],1.2,mode='nearest')[8:19]
    if i<2: z[:,i]=gaussian_filter1d(new[:,i],2,mode='nearest')
z[25:,2]=gaussian_filter1d(new[19:,2],1.5,mode='nearest')[6:]
np.save('lisD.npy',z)
def cal(n): return z[n-a0]
def face(n,zz):
    m=cal(n); r=R(*m[3:6]); return np.r_[m[:3]+r@np.array([0,0,zz-.35]),m[3:6]]
p20={int(k):np.array(v) for k,v in json.load(open('p20.json')).items()}
def dans(n,m,P):  # points de la page (pose m) couverts par la page 20 à l'image n
    x,y=pts(m,P); q=np.array(pts(p20[n],C)).T.astype(np.float32); 
    return np.array([cv2.pointPolygonTest(q,(float(u),float(v)),True)>-22 for u,v in zip(x,y)])
m=face(247,.30); print('repos 247',np.round(np.array(pts(m,C)).T).tolist())
print('controle page 20 au repos (239)',np.round(p20[239],3).tolist(),np.round(face(239,.40),3).tolist())
b=suis(247,m,lambda P:~dans(247,m,P)&~((P[:,0]>1.0)&(P[:,1]<-1.3)),range(248,259))
json.dump({n:v.tolist() for n,v in b.items()},open('p21.json','w'))
