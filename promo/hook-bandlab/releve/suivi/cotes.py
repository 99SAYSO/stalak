# où tombent les quatre côtés du logo (en unités, à plat) : filet clair au bord de la face, et limite extérieure du rouge
import sys; sys.path.insert(0,'/tmp')
from rect import *
PAS=.0075
SEG=[('droite',(3.45,4.1,-1.7,-.8)),('droite',(3.45,4.1,-.8,.2)),('gauche',(-4.1,-3.45,-1.9,-.6)),('gauche',(-4.1,-3.45,-.6,.6)),('gauche',(-4.1,-3.45,.6,1.9)),('haut',(-1.9,-.8,3.45,4.1)),('haut',(-.8,.3,3.45,4.1)),('haut',(.3,1.3,3.45,4.1)),('bas',(-1.9,-.6,-4.1,-3.45)),('bas',(-.6,.6,-4.1,-3.45)),('bas',(.6,1.9,-4.1,-3.45))]
def mesure(f,n):
    i=g(f,n)
    if i.shape[1]==1080: i=cv2.resize(cv2.GaussianBlur(i,(0,0),.8),(720,1280),interpolation=cv2.INTER_AREA)
    o=[]
    for nom,(a,b,c,d) in SEG:
        q=redresse(i,n,a,b,c,d,PAS).astype(float); q=np.median(q,0) if nom in('droite','gauche') else np.median(q,1); u=(a+(np.arange(len(q))+.5)*PAS) if nom in('droite','gauche') else d-(np.arange(len(q))+.5)*PAS
        if nom in('gauche','bas'): u=-u
        k=np.argsort(u); u,q=u[k],q[k]; G=cv2.GaussianBlur(q[:,1:2],(1,0),0,sigmaY=1.2)[:,0] if 0 else np.convolve(np.pad(q[:,1],3,'edge'),np.ones(7)/7,'valid'); base=np.median(G[:14]); r=q[:,2]-q[:,1]; r=np.convolve(np.pad(r,2,'edge'),np.ones(5)/5,'valid')
        j=np.where(G>base+16)[0]; uin=u[j[0]] if len(j) else np.nan
        z=np.where((r<95)&(u>3.7))[0]; uout=u[z[0]] if len(z) else np.nan; o.append((uin,uout))
    return np.array(o)
if __name__=='__main__':
    L=eval(sys.argv[1])
    for n in L:
        l=[mesure('/tmp/rh/%04d.png',n)]+([mesure(sys.argv[2]+'/%04d.jpg',n)] if len(sys.argv)>2 else [])
        for t,m in zip(('lui ','nous'),l): print(n,t,'filet',' '.join('%.3f'%v for v in m[:,0]),'| dehors',' '.join('%.3f'%v for v in m[:,1]))
