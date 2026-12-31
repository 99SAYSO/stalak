# plan penché [Y, b] de chaque plan : reflet de la barre blanche des téléphones (et du bas du calendrier), téléphones remis à leur vraie taille (k)
import sys; sys.path.insert(0,'/tmp'); from cadres import *
from scipy.ndimage import gaussian_filter
from scipy.optimize import least_squares as ls
def monde(n,f,p,k=1): m=pose(n,f); w=np.array([p],float)@rot(*m[3:]).T+m[:3]; w=w[0]; return np.array([w[0]*k,w[1]*k,D-(D-w[2])*k])
def ecr(w): s=D/(D-w[2]); return (540+w[0]*100*s)/1.5,(960-w[1]*100*s)/1.5
def refl(w,Y,b): N=np.array([0,1,-b])/np.hypot(1,b); return w-2*((w-np.array([0,Y,0]))@N)*N
def cherche(f,x,y0,y1,demi=38,signe=1):
    g=orig(f).astype(float).sum(2); c=g[y0:y1,max(0,int(x-demi)):min(720,int(x+demi))].mean(1); c=c-gaussian_filter(c,14); c=gaussian_filter(c,2.5)*signe; j=int(c.argmax()); return y0+j,c[j]
CAS={'H2':[('telH',-5.095,1,[1100,1155],range(482,496,2)),('telH0',-4.806,1.0645,[1125,1165],range(482,496,2)),('telH1',-4.806,1.0645,[1125,1165],range(482,496,2))],
 'I':[('telIg',-4.37,1.185,[1140,1185],range(516,538,3)),('telId',-4.37,1.185,[1140,1215],range(516,538,3))],
 'K':[('telK0',-4.3125,1.185,[1100,1140],range(606,649,6)),('telK1',-4.3125,1.185,[1100,1140],range(606,649,6))]}
def fait():
  for nom,L in CAS.items():
    P=[]
    for n,h,k,(a,b),F in L:
        for f in F:
            w=monde(n,f,[0,h,0],k); x,y=ecr(w); yy,v=cherche(f,x,a,b); P.append((n,f,w,yy,v)); 
        print(nom,n,'vrai y',round(y),'x',round(x),'reflets',[(p[1],p[3],round(p[4])) for p in P if p[0]==n],'z %.1f'%w[2])
    if nom=='I':
        for f,yy in ((518,1228),(525,1228),(532,1236),(536,1238)): P.append(('calI',f,monde('calI',f,[.2,-4.135,0]),yy,9))
    e=lambda q:[ecr(refl(w,q[0],q[1]))[1]-yy for _,f,w,yy,v in P]
    z=ls(e,[-7.5,.05],loss='soft_l1',f_scale=2); z0=ls(lambda q:e((q[0],0)),[-7.5],loss='soft_l1',f_scale=2)
    print(nom,'Y %.3f b %.3f'%tuple(z.x),np.round(z.fun).astype(int).tolist(),'| b=0 Y %.3f'%z0.x[0],np.round(z0.fun).astype(int).tolist())
if __name__=='__main__': fait()
