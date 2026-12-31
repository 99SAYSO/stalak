import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(6.94,7.84,46,52,.97)
def dq(q): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),[0,-2,0,-.15,0,0]).x
sansic=lambda P:(~((P[:,0]>.3)&(P[:,1]<-1.4))).astype(float)
m=dq([[152,560],[528,570],[537,989],[146,983]]); print('496 depart',np.round(m,3))
a,T=suit(497,m,[497,496],k=(.6,5,6),ec=(10,5,2.5),poids=sansic)
b,_=suit(497,a[497],range(498,508),T,k=(.3,2,2),poids=sansic)
d={**a,**b}; json.dump({n:d[n].tolist() for n in sorted(d)},open('p19.json','w'))
