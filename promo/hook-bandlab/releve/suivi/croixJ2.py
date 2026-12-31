import sys; sys.path.insert(0,'/tmp'); from croixJ import disque; from bord3 import rot,MV,F,D
import numpy as np
from scipy.optimize import least_squares
from multiprocessing import Pool
def d(n): return n,disque('/tmp/rh/%04d.png',n)
if __name__=='__main__':
    with Pool(4) as P: M={n:v for n,v in P.map(d,list(range(0,53))+list(range(551,586))) if v}
    for nom,rg in(('icA',range(0,53)),('icJ',range(552,586))):
        T=MV[nom]; L=[n for n in rg if n in M]
        def pose(n): m=np.array(T['v'][n-T['a']]); return m,rot(*m[3:])
        def pr(v,n):
            m,R=pose(n); o=m[:3]-R@np.array([0,0,.655]); o=o+np.array([0,.06*(D-m[2])/D,0]); q=np.array(v[:3])*np.array([1.017,1.022,1]); w=o+R@q; Z=D-w[2]; return 360+F*w[0]/Z,640-F*w[1]/Z,v[3]*F/Z
        def res(v): return np.array([[a-b for a,b in zip(pr(v,n),M[n])] for n in L]).ravel()
        r=least_squares(res,[3.49,3.66,.8,1.2],loss='soft_l1'); e=res(r.x).reshape(-1,3); print(nom,'place locale x,y,z',np.round(r.x[:3],3).tolist(),'rayon',round(r.x[3],3),'reste moyen px',np.round(np.abs(e).mean(0),2).tolist(),'max',np.round(np.abs(e).max(0),1).tolist()); r0=res([3.491,3.66,.55+.23,1.215]).reshape(-1,3); print('   avec nos valeurs',np.round(np.abs(r0).mean(0),2).tolist())
