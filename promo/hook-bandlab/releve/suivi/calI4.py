import sys; sys.path.insert(0,'/tmp')
from icD import *
from bords import bord
regle(6.94,7.84,46,52,.97)
def dq(q,x0=(0,-2.4,0,-.15,0,0)): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
quoi=sys.argv[1]; K=dict(k=(.3,8,8),ec=(6,2.5))
if quoi=='c':
    m=np.array([-.335,-2.407,-5.179,-.135,-.003,-.003]); s2=lambda P:(~((P[:,0]>.3)&(P[:,1]<-1.4))).astype(float)
    b,_=suit(497,m,[497,498],None,poids=s2,**K); json.dump({n:v.tolist() for n,v in b.items()},open('fI_c2.json','w'))
if quoi=='d':
    # page 20 à l'arrêt, image 504 : bord gauche, haut et bas
    g,_=bord(504,'x',range(690,1000,4),175,-1); b,_=bord(504,'y',range(170,320,4),1000,1); print('504 gauche',np.polyval(g,600),np.polyval(g,1000),'bas',np.polyval(b,170),np.polyval(b,300))
    s=cv2.imread('/tmp/rh/0504.png').astype(float)
    for x in (170,200,230,260,300,340): print('haut',x,[int(v) for v in s[540:566,x].min(1)])
