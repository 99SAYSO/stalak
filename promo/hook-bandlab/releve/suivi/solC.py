import sys; sys.path.insert(0,'/tmp'); from solB2 import *
FA=list(range(80,-1,-2)); FJ=[538+2*k for k in range(24)]; lib=int(sys.argv[1]) if len(sys.argv)>1 else 6
with Pool(4) as P: D=dict(zip(FA+FJ,P.map(prep,FA+FJ)))
ref=76; L,m=D[ref]; T=lire(L,xs,ys); M=(lire(m,xs,ys)>.98)*(xs>=0)*(xs<=719)
def suite(F,p):
    R={}
    for f in F: p,e,n=cale(*D[f],T,M,p,libre=lib); R[f]=(p,e,n)
    return R
with Pool(2) as P: a=P.apply_async(suite,(FA,np.zeros(8))); j=P.apply_async(suite,(FJ[::-1],np.zeros(8))); R={**a.get(),**j.get()}
for f in sorted(R): p,e,n=R[f]; print(f,np.round(p*np.array([360]*6+[1]*2)*1,1).tolist(),'ec %.2f'%e,'part %.2f'%n)
json.dump({str(f):[p.tolist(),e] for f,(p,e,n) in R.items()},open('/tmp/solA%d.json'%lib,'w'))
