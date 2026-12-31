# phase calme de l'éventail : chaque carte avance tout droit, à vitesse constante (une droite par paramètre)
from carteN import *
def calme(c,F,n0=234):
    P0={n:np.array(K[c][n]) for n in F}
    with ProcessPoolExecutor(4) as ex: M=list(ex.map(mesures,[(n,c,P0[n].tolist(),5,9) for n in F]))
    M=[np.array(m) for m in M]; lib=[0,1,2,5]
    def pose(x,n): p=np.zeros(6); p[3],p[4]=-.15,-.01; p[lib]=x[:4]+x[4:]*(n-n0); return p
    def e(x,i,n): m=M[i]; return ((ecran(pose(x,n),np.c_[m[:,0],m[:,1],np.full(len(m),Zf)],S)-m[:,2:4])*m[:,4:6]).sum(1)+m[:,6]
    A=np.median([P0[n] for n in F],0)[lib]; x0=np.r_[A,0,0,.03,0]
    r=lambda x: np.r_[np.concatenate([e(x,i,n) for i,n in enumerate(F)]),(x[4:]-[0,0,.037,0])/[.004,.004,.01,.0006]*3]
    s=least_squares(r,x0,loss='soft_l1',f_scale=.4,x_scale=[1,1,3,.1,.1,.1,.3,.01]); return s.x,[round(float(np.median(np.abs(e(s.x,i,n)))),2) for i,n in enumerate(F)],pose
if __name__=='__main__':
    out={}
    for c,F in ((0,range(229,235)),(1,range(221,235)),(2,[220,221,222,223,227,228,229,230,231,232,233,234]),(3,[224,229,230,231,232,233,234]),(4,range(232,235))):
        x,q,pose=calme(c,list(F)); out[c]=x.tolist(); print(c,'à 234',np.round(x[:4],3),'par image',np.round(x[4:],4),'reste',q)
    json.dump(out,open('/tmp/calme.json','w'))
