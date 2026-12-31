# H2 : pente fixe, hauteur du sol image par image (la caméra tremble à 478)
import sys; sys.path.insert(0,'/tmp'); from solH4 import *
S=[p for p in P if p[1]>=484]
def e2(q,P): return np.array([ecr(refl(monde(n,f,[0,B[n][0],0],B[n][1]),q[0],q[1]))[1]-y for n,f,y in P])
for k in (1.0645,): z=ls(e2,[-7,.1],args=(S,)); print('fixe : Y %.3f b %.3f'%tuple(z.x),np.round(e2(z.x,S)).astype(int).tolist()); b=z.x[1]
for f in (476,478,480,484,492):
    Q=[p for p in P if p[1]==f]; z=ls(lambda q:e2((q[0],b),Q),[-7]); print(f,'Y %.3f'%z.x[0],np.round(z.fun).astype(int).tolist())
