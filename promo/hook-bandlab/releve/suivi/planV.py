import numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,rot,D
p,zl=.35,.12
def proj(n,f,u,v,z,zc):
    m=pose(n,f); R=rot(*m[3:6]); W=R@np.array([u,v,z-p])+m[:3]; C=np.array([0,0,D]); d=W-C; nn=R[:,2]; O=R@np.array([0,0,zc-p])+m[:3]; t=((O-C)@nn)/(d@nn); return R.T@(C+t*d-m[:3])
for n,f in (('calD',264),('calI',528)):
    print(n,'bas -4.073 ->',proj(n,f,0,-4.073,.12,-.68)[1],' barre: bas avant 4.012@.52 ->',proj(n,f,0,4.012,.52,.12)[1],' haut avant 4.85@.52 ->',proj(n,f,0,4.85,.52,.12)[1])
    for z in (-.3,-.43,-.55,-.68): print('   arrête arrière du dessous z',z,'->',proj(n,f,0,4.012,z,.12)[1])
