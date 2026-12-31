import sys; sys.path.insert(0,'/tmp'); from miroir2 import *
L=charge2('telH',[455,460,465,470],1.8); T=[]
for a in (0,.02,.04,-.02): z=minimize(cout2,(-6.5,.02,a),args=(L,),method='Nelder-Mead',options=dict(xatol=.001,fatol=1e-5,initial_simplex=[[-6.5,.02,a],[-6.45,.02,a],[-6.5,.05,a],[-6.5,.02,a+.02]])); T.append((1-z.fun,*np.round(z.x,3)))
print('H1',sorted(T)[::-1][:2])
from scipy.optimize import least_squares as ls
def cale(nom,n,f,pt,cib,b): # points locaux -> px visés ; cherche Y (et a)
    P=np.array([[*p,0] for p in pt],float); _,w=pj(pose(n,f),P); k=len(pt)
    r=ls(lambda q:(reflet(w,q[0],b,q[1] if k>1 else 0)-np.array(cib)).ravel()*[0,1]*1 if False else (reflet(w,q[0],b,q[1] if k>1 else 0)[:,1]-np.array(cib)[:,1]),[-7,0][:max(1,min(2,k))]); print(nom,f,'b',b,'->',np.round(r.x,3),'reste',np.round(r.fun,1))
for b in (0,.15): cale('G','telG',412,[(-1.9,-4.93),(1.9,-4.93)],[(0,1232),(0,1222)],b)
for b in (0,.15): cale('I','telIg',525,[(0,-4.5+.15)],[(140,1156.5)],b)
for b in (0,.15,.3): cale('G2','telG2',432,[(0,-4.83+.13)],[(350,1237)],b)
