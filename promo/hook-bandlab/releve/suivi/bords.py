# bords du logo : couleurs chez lui et chez nous, face à face, et planche agrandie
import sys; sys.path.insert(0,'/tmp')
from rect import *
L=[int(v) for v in sys.argv[1].split(',')]; f2=sys.argv[2]+'/%04d.jpg'; tot=[]
for n in L:
    for nom,(a,b,c,d) in (('droite',(3.5,4.5,-1.6,-.2)),('gauche',(-4.4,-3.4,-1.5,1.5)),('haut',(-1.5,1.2,3.5,4.4)),('bas',(-1.5,1.5,-4.4,-3.5))):
        V=[]
        for f in ('/tmp/rh/%04d.png',f2):
            i=g(f,n); 
            if i.shape[1]==1080: i=cv2.resize(cv2.GaussianBlur(i,(0,0),.8),(720,1280),interpolation=cv2.INTER_AREA)
            q=redresse(i,n,a,b,c,d,.015).astype(float)
            if nom in('droite','gauche'): p=np.median(q,0); u=a+(np.arange(len(p))+.5)*.015
            else: p=np.median(q,1); u=d-(np.arange(len(p))+.5)*.015
            if nom in('gauche','bas'): u=-u
            o=np.argsort(u); u,p=u[o],p[o]; V.append(np.stack([np.interp(np.arange(3.64,3.98,.03),u,p[:,k]) for k in (2,1,0)],1))
        e=np.abs(V[0]-V[1]).mean(); tot.append(e); print(n,nom.ljust(6),'écart %.1f'%e); 
        if len(sys.argv)>3: [print('   ',t,' '.join('%02x%02x%02x'%tuple(int(x) for x in r) for r in v)) for t,v in zip(('lui ','nous'),V)]
print('moyenne %.2f'%np.mean(tot))
