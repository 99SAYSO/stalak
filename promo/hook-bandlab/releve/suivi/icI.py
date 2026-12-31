import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(3,3)
m=deq2([[489.1,946.4],[702.6,991.5],[669.9,1216.1],[460.1,1168.7]]); print('525',np.round(m,3),np.round(np.array(pts(m,phD.C)).T,1).tolist())
quoi=sys.argv[1]; K=dict(k=(.3,3,3),ec=(6,2.5))
if quoi=='a': a,T=suit(525,m,range(525,538),**K)
if quoi=='b': a,T=suit(525,m,range(525,508,-1),**K)
if quoi=='c':
    T={s:lire(525,m,s)[0] for s in (6,2.5)}
    # coins lus sur 501
    m1=deq2([[453,938],[652,968],[619,1172],[430,1126]]); print('501',np.round(m1,3))
    a,_=suit(525,m1,[501,500,499,498,497,496],T,**K); b,_=suit(525,a[501],[502],T,k=(.3,30,30),ec=(6,2.5),poids=lambda P:(P[:,1]<-.2).astype(float)); a={**a,**b}
json.dump({n:v.tolist() for n,v in a.items()},open(f'icI_{quoi}.json','w'))
