import sys; sys.path.insert(0,'/tmp')
from icD import *
regle(3,3)
def multi(q,cote=3):
    best=[]
    for ry in (-.5,-.3,-.1,.1,.3,.5):
        for rx in (-.4,-.2,0,.2):
            r=least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),[3,-6,2,rx,ry,-.18]); best.append((round(r.cost,2),*np.round(r.x,3)))
    best=sorted(set(best)); return best[:4]
for n,q in {525:[[489.1,946.4],[702.6,991.5],[669.9,1216.1],[460.1,1168.7]],501:[[453,938],[652,968],[619,1172],[430,1126]]}.items():
    print(n); [print('  ',b) for b in multi(q)]
