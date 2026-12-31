# plan H2 : la barre blanche de chaque téléphone et son reflet, suivis image par image (la barre reflétée est cherchée entre le bas du téléphone et 110 px plus bas)
import sys; sys.path.insert(0,'/tmp'); from cadres import *
from scipy.ndimage import gaussian_filter
HB={'telH':-5.245+.15,'telH0':-4.946+.14,'telH1':-4.946+.14}
def pt(m,p): w=np.array([p])@rot(*m[3:]).T+m[:3]; s=D/(D-w[0,2]); return (540+w[0,0]*100*s)/1.5,(960-w[0,1]*100*s)/1.5,w[0]
P=[]
for f in range(474,496,2):
    g=orig(f).astype(float).sum(2)
    for n in HB:
        m=pose(n,f); x,y,w=pt(m,[0,HB[n],0]); 
        if not 40<x<680: continue
        xa=max(0,int(x-38)); xb=min(720,int(x+38)); y0=int(y+18); y1=min(1278,int(y+130)); c=g[y0:y1,xa:xb].mean(1); 
        c=c-gaussian_filter(c,16); c=gaussian_filter(c,2.5); j=int(c.argmax()); P.append((f,n,round(x),round(y),y0+j,round(c[j],1),[round(v,2) for v in w]))
for p in P: print(*p)
