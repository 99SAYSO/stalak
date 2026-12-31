import sys; sys.path.insert(0,'/tmp')
from icD import *
def dq(q,x0=(0,0,0,-.15,0,0)): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
out={}
S=(8,4,2)
# rideau : 12 lames + barre rouge
WS=6.05; HS=WS*1.474*1.0
def essai(h):
    regle(WS,h,60,80,.985); m=dq([[164.5,553.7],[558.5,560.7],[557,1152],[146,1150]]); r=np.array(pts(m,phD.C)).T-np.array([[164.5,553.7],[558.5,560.7],[557,1152],[146,1150]]); return m,np.abs(r).max()
for h in np.arange(8.6,9.6,.1): print(round(h,2),np.round(essai(h)[0],3).tolist(),round(essai(h)[1],2))
