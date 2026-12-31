import sys; sys.path.insert(0,'/tmp'); from bord3 import *
from multiprocessing import Pool
# même mesure sur l'original et sur le nôtre : bords gauche, droit, haut, bas de la silhouette (écart en pixels 720)
def bords(I,m,Hs,cap):
    # chaque bord est cherché seul : on déplace la ligne du bord le long de sa normale et on garde la force maximale
    out=[]
    for k,(a,b,nn) in enumerate((((-.5,-.38),(-.5,.38),(-1,0)),((.5,-.38),(.5,.38),(1,0)),((-.32,.5),(.32,.5),(0,1)),((-.32,-.5),(.32,-.5),(0,-1)))):
        W=Hs*.485; u=np.linspace(0,1,60)[:,None]; base=np.array([[a[0]*W,a[1]*Hs,0]])*(1-u)+np.array([[b[0]*W,b[1]*Hs,0]])*u; best=(-1,0)
        for d in np.arange(-.16,.45,.01):
            P=base+np.array([[nn[0]*d,nn[1]*d,0]]); s,ok,q=score(I,m,P,np.repeat([[*nn,0]],60,0),None,cap)
            if s>best[0]: best=(s,d)
        out.append((round(float(best[1]),2),round(best[0])))
    return out
def un(a):
    nom,Hs,n,cap=a; m=np.array(MV[nom]['v'][n-MV[nom]['a']]); o=bords(Im(n),m,Hs,cap); p=bords(Im(n,src='/tmp/im3/%04d.jpg'),m,Hs,cap); return f'{nom} {n} original g,d,h,b {o}  nôtre {p}'
if __name__=='__main__':
    L=[('telG',10.4,n,True) for n in(405,410,414,418)]+[('telG2',10.4,n,True) for n in(432,436,440,445,450)]+[('telH',10.6,n,False) for n in(456,468,478,483,488,494)]
    with Pool(4) as p:
        for r in p.imap(un,L): print(r,flush=True)
