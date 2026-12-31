import sys; sys.path.insert(0,'/tmp')
from icD import *
def dq(q,x0=(0,0,0,-.13,0,0)): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
Q=json.load(open('quads.json'))['telE']
for h in (9.2,9.4,9.6): 
    regle(4.56,h); m=dq(Q['300']); print(h,np.round(m,3).tolist(),'res',round(float(np.abs(np.array(pts(m,phD.C)).T-np.array(Q['300'])).max()),2))
regle(4.56,9.4)
T={}
for n in range(283,305): T[n]=dq(Q[str(n)]); print(n,np.round(T[n],3).tolist(),round(float(np.abs(np.array(pts(T[n],phD.C)).T-np.array(Q[str(n)])).max()),2))
json.dump({n:v.tolist() for n,v in T.items()},open('telE.json','w'))
regle(6.05,8.9,64,90,.985); m=dq([[164.5,553.7],[558.5,560.7],[557,1152],[146,1150]]); print('318',np.round(m,3))
S=(8,4,2)
# légende incrustée masquée : y 990 à 1070 à l'écran -> en coordonnées de la plaque
x,y=pts(m,phD.P); leg=((y>985)&(y<1072)&(x<640))
P0=phD.P.copy()
ma=lambda P:(~leg).astype(float)
a,Tp=suit(318,m,range(318,313,-1),None,k=(.3,20,20),ec=S,poids=ma); b,_=suit(318,m,[319],Tp,k=(.3,20,20),ec=S,poids=ma)
d={**a,**b}
json.dump({n:d[n].tolist() for n in sorted(d)},open('volE1.json','w'))
