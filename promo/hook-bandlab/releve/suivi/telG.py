import sys; sys.path.insert(0,'/tmp')
from icD import *
Q=json.load(open('quads.json')); M=json.load(open('mouv-v3f.json'))
def dq(q,x0): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
regle(5.15,10.4,60,110,1.0)
S=(10,5,2.5)
def go(n0,ns,x0,kk=(.4,8,2)):
    m=dq(Q['telG' if n0<426 else 'telG2'][str(n0)],x0); x,y=pts(m,phD.P); leg=(y>980)&(y<1075); po=lambda P:(~leg).astype(float)
    d,T=suit(n0,m,ns,ec=S,k=kk,poids=po); return m,d
print('--- G'); m,a=go(421,[421,422,423,424,425],[0,-.6,.6,-.24,-.05,-.06])
print('--- G2'); m2,b=go(430,[430,429,428,427,426],[-.15,-.57,1.77,-.17,-.5,-.08])
m3,c=go(430,range(430,440),[-.15,-.57,1.77,-.17,-.5,-.08])
json.dump({'G':{n:v.tolist() for n,v in a.items()},'G2':{n:v.tolist() for n,v in {**b,**c}.items()}},open('telG.json','w'))
print('ancien G2'); [print(n,np.round(M['telG2']['v'][n-426],3).tolist()) for n in (426,428,430,432,434,436,438)]
