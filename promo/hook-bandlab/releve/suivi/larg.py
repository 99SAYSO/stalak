import sys; sys.path.insert(0,'/tmp'); from ligneB import *
from concurrent.futures import ProcessPoolExecutor
T=json.load(open('/tmp/mouv-v3h.json'))['telB']; h=9.9*.972
def un(n): # largeur libre
    m=np.array(T['v'][n-T['a']]); m[4]-=.14 if n<126 else 0; x,e,o=ajuste(n,m,4.77,h,True); return n,x,e,o
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for n,x,e,o in ex.map(un,(90,96,102,106,110,114,118,121,132,133,136,139,142,146,150,156,160,162)): print(n,'largeur %.3f'%x[6],'rx %.3f ry %.3f rz %.3f'%tuple(x[3:6]),'écart %.2f vu %.2f'%(e,o))
