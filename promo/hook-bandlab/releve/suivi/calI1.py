import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(6.94,7.84,46,52,.97)
def dq(q): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),[0,-2,2,-.15,0,0]).x
sansic=lambda P:(~((P[:,0]>.45)&(P[:,1]<-.9))).astype(float)
m=dq([[124,554],[587,546],[598,1065],[115,1065]]); print('525 depart',np.round(m,3))
a,T=suit(525,m,range(525,538),k=(.6,5,6),ec=(10,5,2.5),poids=sansic); b,_=suit(525,m,range(524,508,-1),T,poids=sansic)
d={**a,**b}; json.dump({n:d[n].tolist() for n in sorted(d)},open('faceI.json','w'))
