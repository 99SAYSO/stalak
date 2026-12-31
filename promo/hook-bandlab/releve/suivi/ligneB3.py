import sys; sys.path.insert(0,'/tmp'); from ligneB import *
from concurrent.futures import ProcessPoolExecutor
T=json.load(open('/tmp/mouv-v3h.json'))['telB']; h=9.9*.972; w=float(sys.argv[1]) if len(sys.argv)>1 else 4.77
def chaine(a):
    n0,n1=a; pas=1 if n1>n0 else -1; m=np.array(T['v'][n0-T['a']]); m[4]+=-.14 if n0<126 else 0
    x,e,o=ajuste(n0,m,w,h); R=[(n0,x.tolist(),e,o)]; v=np.zeros(6)
    for n in range(n0+pas,n1+pas,pas):
        c=[]
        for q in (x[:6]+.8*v,x[:6]): y,e,o=ajuste(n,q,w,h,larg=(12,7,4)); c.append((e+.8*(1-o),y,e,o))
        c.sort(key=lambda t:t[0]); y,e,o=c[0][1:]; v=y[:6]-x[:6]; x=y; R.append((n,x.tolist(),e,o))
    return R
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: R=sum(ex.map(chaine,[(96,81),(97,112),(118,113),(119,128),(140,129),(141,152),(162,153)]),[])
    R.sort(); json.dump(R,open('/tmp/ligneB.json','w'))
    for n,x,e,o in R: print(n,' '.join(f'{v:7.3f}' for v in x[:6]),f'{e:.2f} {o:.2f}')
