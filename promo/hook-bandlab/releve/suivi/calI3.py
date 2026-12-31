import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(6.94,7.84,46,52,.97)
def dq(q,x0=(0,-2.4,0,-.15,0,0)): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
sansic=lambda P:(~((P[:,0]>.45)&(P[:,1]<-.9))).astype(float)
quoi=sys.argv[1]
if quoi=='a':
    m=dq([[126.2,555.3],[568.4,547.6],[586.1,1053.3],[125.4,1061.5]]); print('525 depart',np.round(m,3))
    a,T=suit(525,m,range(525,538),k=(.3,3,3),ec=(6,2.5),poids=sansic); json.dump({n:a[n].tolist() for n in a},open('fI_a.json','w'))
if quoi=='b':
    m=dq([[126.2,555.3],[568.4,547.6],[586.1,1053.3],[125.4,1061.5]])
    b,T=suit(525,m,range(525,510,-1),k=(.3,3,3),ec=(6,2.5),poids=sansic); json.dump({n:b[n].tolist() for n in b},open('fI_b.json','w'))
if quoi=='c':
    # page 19 à l'arrêt : 496 à 498 ; coins par les droites
    def coins(n):
        from bords import bord
        d,_=bord(n,'x',range(690,880,4),515,1); g,_=bord(n,'x',range(690,940,4),175,-1); b,_=bord(n,'y',range(170,380,4),930,1)
        h=[0,TOP[n]]
        x=lambda A,y:np.polyval(A,y); yb=lambda xx:np.polyval(b,xx); xd=np.polyval(d,yb(540)); xg=np.polyval(g,yb(140))
        return [[x(g,TOP[n]),TOP[n]],[x(d,TOP[n]),TOP[n]],[xd,yb(xd)],[xg,yb(xg)]]
    TOP={497:558.5}
    q=coins(497); print(np.round(q,1).tolist()); m=dq(q,(-.3,-2.4,-5.8,-.15,0,0)); print('497 depart',np.round(m,3), np.round(np.array(pts(m,phD.C)).T,1).tolist())
    s2=lambda P:(~((P[:,0]>.3)&(P[:,1]<-1.4))).astype(float)
    a,T=suit(497,m,[497,496],k=(.3,3,3),ec=(6,2.5),poids=s2); b,_=suit(497,m,[498],T,k=(.3,3,3),poids=s2)
    json.dump({n:v.tolist() for n,v in {**a,**b}.items()},open('fI_c.json','w'))
