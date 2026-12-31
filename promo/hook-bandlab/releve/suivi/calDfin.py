import sys; sys.path.insert(0,'/tmp')
from icD import *
from scipy.ndimage import gaussian_filter1d
regle(6.94,7.84,50,56,.97)
def dq(q): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),[0,-2,2,-.15,0,0]).x
# page 22 à l'arrêt : on ignore le bas droite (logo devant)
sansic=lambda P:(~((P[:,0]>.55)&(P[:,1]<-1.1))).astype(float)
m=dq([[110,507],[600,515],[600,1080],[89,1066]]); print('264',np.round(m,3))
a,T=suit(264,m,range(265,283),k=(.6,5,6),ec=(10,5,2.5),poids=sansic); b,_=suit(264,m,range(264,253,-1),T,poids=sansic)
m0=[-0.188,-1.994,0.147,-0.152,-0.082,-0.015]
c1,T0=suit(239,m0,range(239,234,-1),poids=sansic)
d={**a,**b,**c1}; json.dump({n:d[n].tolist() for n in sorted(d)},open('faceD.json','w'))
