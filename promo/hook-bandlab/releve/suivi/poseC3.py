import sys; sys.path.insert(0,'/tmp'); import poseC as pc; from poseC import *
O=np.load('/tmp/origC.npy'); N0=163; N=13; BI=np.array([-.1,-.1,-.15,.4,.4,-.35,-.15,-.9,-1.])
M0=np.load('/tmp/telC2.npy')[:N]; SG=np.array([.006,.006,.05,.004,.004,.002]); f0=np.ones(N); f0[:8]=[6,6,5,4,3,2.5,2,1.5]
def res(x,lib):
    pc.W=x[-2] if lib else 5.1975; pc.EP=x[-1] if lib else .495; M=x[:N*6].reshape(N,6); r=[(pc.sil(M[i],N0+i)+BI-O[i])*4 for i in range(N)]
    d2=(M[2:]-2*M[1:-1]+M[:-2])/(SG*f0[1:-1,None]); return np.concatenate([np.concatenate(r),d2.ravel(),[(pc.EP-.495)/.2,(pc.W-5.1975)/.3]])
for lib in (0,1):
    s=least_squares(res,np.r_[M0.ravel(),5.1975,.495],args=(lib,),x_scale=np.r_[np.tile([1,1,3,.2,.2,.1],N),.3,.3],max_nfev=80); M=s.x[:N*6].reshape(N,6); print('libre' if lib else 'fixe','cout %.1f'%s.cost,'largeur',round(s.x[-2],3),'epaisseur',round(s.x[-1],3)); pc.W=s.x[-2]; pc.EP=s.x[-1]
    for i in (1,4,8,12): print(N0+i,np.round(M[i],3),'reste',np.round(pc.sil(M[i],N0+i)+BI-O[i],2))
