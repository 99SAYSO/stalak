import sys; sys.path.insert(0,'/tmp'); from solP import *
from lum import sol
bars=[(429,1236),(430,1233),(431,1233),(432,1233),(433,1235),(434,1239),(435,1245),(436,1252)]; omb=[(432,215,1118),(440,225,1148),(450,290,1205)]
def e(q,det=False):
    Y,b,lx,lz=q; r=[ecr(refl(monde('telG2',f,[0,-4.71,0]),Y,b))[1]-y for f,y in bars]; o=[]
    for f,px,py in omb:
        w=monde('telG2',f,[-2.59,-5.24,0]); N=np.array([0,1,-b]); d=np.array([lx,1,lz]); t=(w@N-Y)/(d@N); c=w-t*d; x,y=ecr(c); o+=[(x-px)*.3,(y-py)*.6]
    return np.array(r+o)
for b0 in (0,.1,.2): z=ls(e,[-7,b0,-.7,.7],loss='soft_l1',f_scale=3); print('Y %.3f b %.3f lumière (%.2f,1,%.2f)'%tuple(z.x),'coût %.1f'%z.cost,'barres',np.round(e(z.x)[:8]).astype(int).tolist(),'ombres',np.round(e(z.x)[8:]).astype(int).tolist())
