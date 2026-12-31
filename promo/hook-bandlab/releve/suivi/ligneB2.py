import sys; sys.path.insert(0,'/tmp'); from ligneB import *
from concurrent.futures import ProcessPoolExecutor
T=json.load(open('/tmp/mouv-v3h.json'))['telB']; h=9.9*.972
def un(a):
    n,w=a; m=np.array(T['v'][n-T['a']]); 
    if n<126: m[4]-=.12
    b=None
    for dy in (0,-.12,.12):
        q=m.copy(); q[4]+=dy; x,e,o=ajuste(n,q,w,h,False)
        if b is None or e<b[1]: b=(x,e,o)
    return n,w,b
if __name__=='__main__':
    J=[(n,w) for w in (4.7,4.8,4.9,5.0,5.1) for n in (96,102,110,118,140,150,160)]
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(un,J))
    for w in (4.7,4.8,4.9,5.0,5.1):
        r=[x for x in R if x[1]==w]; print('largeur',w,'écart moyen %.3f'%np.mean([x[2][1] for x in r]),' '.join(f"{x[0]}: {x[2][1]:.2f} rx {x[2][0][3]:+.2f} ry {x[2][0][4]:+.2f} rz {x[2][0][5]:+.3f}" for x in r))
