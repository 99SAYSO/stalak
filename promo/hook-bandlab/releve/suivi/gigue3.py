import sys; sys.path.insert(0,'/tmp'); a=sys.argv; sys.argv=['x']
from gigue2 import *
def phase(o,w=21.):
    t=o[:,0]/30; A=np.stack([np.sin(w*t),np.cos(w*t),np.ones_like(t)],1); W=np.ones(len(o))
    for _ in range(6):
        q=np.linalg.lstsq(A*W[:,None],o[:,1]*W,rcond=None)[0]; r=np.abs(A@q-o[:,1]); W=1/np.maximum(r,.4)
    return float(np.hypot(q[0],q[1])),float(np.arctan2(q[1],q[0])%(2*np.pi)),float(q[2]),float(np.median(r))
nom=a[1]; Z={'i1':((6,340,240,436),(122,312)),'i2':((262,340,500,436),(380,312)),'i3':((522,340,745,398),(636,312)),'i3h':((540,216,700,398),(636,312)),'r2c3':((570,496,692,720),(636,590)),'r3c3':((570,760,692,1000),(636,870)),'r3c1':((10,900,75,985),(118,872)),'c0':((-50,216,16,440),(-136,312))}
z,c=Z[nom]; j,ref,d,f=[int(v) for v in a[2:6]]; o=suivre(z,j,ref,range(d,f),c); o=o[(o[:,4]>.75)&(np.abs(o[:,1])<9)]
print(nom,'AJ'[j],' '.join(f'{int(q[0])}:{q[1]:.1f}' for q in o)); print('   amplitude %.2f°, phase %.2f (à 21 rad/s), milieu %.2f°, reste %.2f° ; centre x %s y %s'%(*phase(o),np.round(np.percentile(o[:,2],[10,50,90]),1),np.round(np.percentile(o[:,3],[10,50,90]),1)))
