import sys; sys.path.insert(0,'/tmp'); from bord3 import *
from multiprocessing import Pool
Hs=9.87; RAP=.5; T=MV['telH']; Pc,Nc=contour(10.6*.505,10.6,10.6*.075); Ps,Ns=contour(Hs*RAP,Hs,Hs*.075)
def cache(n):
    m=np.array(T['v'][n-T['a']]); q=proj(Pc*1.012@rot(*m[3:]).T+m[:3]); return cv2.convexHull(q.astype(np.float32)),m
def suivi(a):
    s,sens=a; out={}; n0=483
    # départ lu à l'œil sur 483 ; plusieurs essais au départ, puis de proche en proche
    p=np.array([s*4.05,-1.75,-9.1,-.14,s*-.0,-s*.11]) if sens is None else None
    c,m=cache(n0); I=Im(n0); best=None
    for ry in(-.35,-.15,.15,.35):
        p0=p.copy(); p0[4]=ry; p0[3]=m[3]; q,sc=ajuste(I,p0,Ps,Ns,(0,1,2,3,4,5),(.2,.2,.8,.03,.06,.02),c,tenue=(1.5,1.5,4,.12,.4,.08),n=5,larg=(.4,.4,1.5,.05,.1,.04),maxi=500)
        if best is None or sc>best[1]: best=(q,sc)
        print('essai',s,'ry départ',ry,np.round(q,3).tolist(),round(sc,1),flush=True)
    return s,best
if __name__=='__main__':
    with Pool(2) as p: R=p.map(suivi,[(-1,None),(1,None)])
    json.dump({str(s):[b[0].tolist(),b[1]] for s,b in R},open('/tmp/cotes-483.json','w'))
