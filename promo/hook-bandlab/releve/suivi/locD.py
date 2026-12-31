import sys; sys.path.insert(0,'/tmp')
from phD import *
z=np.load('lisD.npy')
def eul(r): # XYZ de three : R=Rx Ry Rz
    b=math.asin(max(-1,min(1,r[0,2]))); return math.atan2(-r[1,2],r[2,2]),b,math.atan2(-r[0,1],r[0,0])
def loc(n,m):
    c=z[n-235]; Rc=R(*c[3:6]); Pc=c[:3]-Rc@np.array([0,0,.35]); Rm=R(*m[3:6]); q=Rc.T@Rm; p=Rc.T@(np.array(m[:3])-Pc)-q@np.array([0,0,.083]); return [*p,*eul(q)]
if __name__=='__main__':
    for k in('p20','p21'):
        d=json.load(open(k+'.json')); print(k)
        for n in sorted(map(int,d)):
            if n<=256: print(n,np.round(loc(n,d[str(n)]),3).tolist())
