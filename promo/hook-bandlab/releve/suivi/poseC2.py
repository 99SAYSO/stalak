import sys; sys.path.insert(0,'/tmp'); from poseC import *
from scipy.sparse import lil_matrix
import poseC as pc; pc.W=5.148
O=np.load('/tmp/origC.npy'); N0=163; N=47 # 163..209
BI=np.array([-.1,-.1,-.15,.3,.3,-1.3,-1.2,-.9,-1.])
MV=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); a0=MV['telC']['a']; T=np.array(MV['telC']['v'],float)[N0-a0:N0-a0+N].copy(); T[:,0]-=.07
SG=np.array([.006,.006,.05,.004,.004,.002]); f0=np.ones(N); f0[:8]=[15,15,12,5,3,2.5,2,1.5]; f0[12:16]=2.5
W_=np.full((N,9),4.); W_[13,7:]=0; bad=~np.isfinite(O[:N]); W_[bad]=0; OO=np.where(bad,0,O[:N]); m175=None
def res(x):
    M=x.reshape(N,6); r=[]
    for i in range(N): r.append((pc.sil(M[i],N0+i)+BI-OO[i])*W_[i])
    d2=(M[2:]-2*M[1:-1]+M[:-2])/(SG*f0[1:-1,None]); 
    # rx, ry : la dérive lente ne change presque pas l'inclinaison
    d1=(M[14:,3:5]-M[13:-1,3:5])/.0016
    return np.concatenate([np.concatenate(r),d2.ravel(),d1.ravel()])
nr=N*9+(N-2)*6+(N-14)*2; S=lil_matrix((nr,N*6),dtype=int)
for i in range(N): S[i*9:i*9+9,i*6:i*6+6]=1
for i in range(N-2):
    for j in range(6):
        for q in range(3): S[N*9+i*6+j,(i+q)*6+j]=1
for i in range(N-14):
    for j in range(2): S[N*9+(N-2)*6+i*2+j,[(13+i)*6+3+j,(14+i)*6+3+j]]=1
s=least_squares(res,T.ravel(),jac_sparsity=S,method='trf',x_scale=np.tile([1,1,3,.2,.2,.1],N),max_nfev=60); M=s.x.reshape(N,6)
print('cout',s.cost,s.nfev)
for i in range(0,N,2): print(N0+i,np.round(M[i],3),'reste',np.round(np.where(bad[i],np.nan,sil(M[i],N0+i)+BI-OO[i]),2))
np.save('/tmp/telC2.npy',M)
