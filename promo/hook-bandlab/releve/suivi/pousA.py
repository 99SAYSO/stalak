import sys; sys.path.insert(0,'/tmp'); from pousM import *
from portE import pose
x0,z0=-.18,2.7
for f in (314,316,318): R,t=pose(f); print(f,'centre dans le monde',(np.array([x0,a0+b0*z0+c0*x0,z0])@R.T+t).round(3))
th=np.radians(np.arange(0,360,2.)); r=np.arange(.3,13,.4); T,Rr=np.meshgrid(th,r)
# couleur : O = B(1-a)+C a  ; on cherche C commun qui minimise l'écart, a(r) libre par image
D=[]
for f in range(314,323):
    q=P(f,x0+Rr*np.cos(T),z0+Rr*np.sin(T)); m=libre(f,q); D.append((f,ech(O[f],q),ech(B[f],q),m))
def essai(C):
    e=n=0; A={}
    for f,o,b,m in D:
        L=[]
        for i in range(len(r)):
            k=m[i]
            if k.sum()<6: L.append(np.nan); continue
            u=C-b[i][k]; v=o[i][k]-b[i][k]; a=(u*v).sum()/(u*u).sum(); L.append(a); e+=((v-a*u)**2).sum(); n+=u.size
        A[f]=L
    return e/n,A
from scipy.optimize import minimize
s=minimize(lambda c: essai(np.array(c))[0],[190,115,110],method='Nelder-Mead',options=dict(maxiter=120,xatol=.5,fatol=.01)); print('couleur',s.x.round(1),'erreur',round(s.fun**.5,1)); _,A=essai(s.x)
print('r   ',' '.join('%4.1f'%v for v in r))
for f in A: print(f,' ',' '.join('  . ' if np.isnan(v) else '%4.2f'%v for v in A[f]))
