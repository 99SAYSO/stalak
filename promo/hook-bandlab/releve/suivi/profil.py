# coupe des quatre bords de l'icône (moyenne le long du côté), en unités de l'icône
import sys; sys.path.insert(0,'/tmp')
from rect import *
L=[int(v) for v in sys.argv[1].split(',')]; f=sys.argv[2]; pas=.016
for n in L:
    i=g(f,n)
    for nom,(a,b,c,d) in (('droite',(3.5,4.5,-1.6,-.2)),('gauche',(-4.4,-3.4,-1.5,1.5)),('haut',(-1.5,1.2,3.5,4.4)),('bas',(-1.5,1.5,-4.4,-3.5))):
        q=redresse(i,n,a,b,c,d,pas).astype(float)
        if nom in('droite','gauche'): p=np.median(q,0); u=a+(np.arange(len(p))+.5)*pas
        else: p=np.median(q,1); u=d-(np.arange(len(p))+.5)*pas
        if nom in ('gauche','bas'): u=-u
        o=np.argsort(u); u,p=u[o],p[o]; s=(u>3.62)&(u<4.3)
        print(n,nom,' '.join(f'{x:.2f}:{int(r[2]):02x}{int(r[1]):02x}{int(r[0]):02x}' for x,r in list(zip(u[s],p[s]))[::2]))
