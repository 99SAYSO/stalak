# hauteur et pente du sol : on cherche le miroir qui fait coïncider le bas du téléphone et son reflet dans l'original
import sys; sys.path.insert(0,'/tmp'); from cadres import *
from scipy.optimize import minimize
dimT={'telG':(5.29,10.06),'telG2':(5.05,9.82),'telH':(5.18,10.49),'telH0':(4.866,9.892),'telH1':(4.866,9.892),'telIg':(4.37,9),'telId':(4.37,9),'telK0':(4.37,8.885),'telK1':(4.37,8.885)}
def pts(n,f,haut=1.8,pas=.05):
    W,H=dimT[n]; u,v=np.meshgrid(np.arange(-W/2+.05,W/2,pas),np.arange(-H/2+.04,-H/2+haut,pas)); P=np.stack([u,v,np.zeros_like(u)],-1); m=pose(n,f); p,w=pj(m,P); return p,w
def reflet(w,Y,b,a=0): # plan y = Y + a x + b z
    N=np.array([-a,1,-b]); N=N/np.linalg.norm(N); d=(w-np.array([0,Y,0]))@N; r=w-2*d[...,None]*N; s=D/(D-r[...,2]); return np.stack([(540+r[...,0]*100*s)/1.5,(960-r[...,1]*100*s)/1.5],-1)
def ncc(a,b): a=a-a.mean(0); b=b-b.mean(0); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-9))
def note_(n,f): return [(45,992,520,75)] if n[:4]=='telG' else []
def cout(q,L,l=0):
    s=0
    for n,f,p,w,A,B in L:
        z=reflet(w,*q); x,y=z[...,0],z[...,1]; ok=(x>2)&(x<717)&(y<1276)&(y>5)&(p[...,0]>2)&(p[...,0]<717)&(p[...,1]<1276)
        for X,Y,a,b in note_(n,f): ok&=~((y>Y)&(y<Y+b)&(x>X)&(x<X+a)); ok&=~((p[...,1]>Y)&(p[...,1]<Y+b)&(p[...,0]>X)&(p[...,0]<X+a))
        if ok.sum()<150: s+=1; continue
        c=lire(A,p)[ok].astype(float); d=lire(B,z)[ok].astype(float); jaune=(c[:,2]>150)&(c[:,1]>140)&(c[:,0]<110); c,d=c[~jaune],d[~jaune]
        if len(c)<150: s+=1; continue
        s+=1-ncc(c,d)
    return s/len(L)
def charge(n,F): 
    L=[]
    for f in F: p,w=pts(n,f); i=orig(f); L.append((n,f,p,w,cv2.GaussianBlur(i,(0,0),sigmaX=1.5,sigmaY=5),i))
    return L
if __name__=='__main__':
    for nom,G,Y0 in (('H1',[('telH',[455,460,465,470])],(-7.4,-5.4)),('H2',[('telH',[480,486,494]),('telH0',[480,486,494]),('telH1',[480,486,494])],(-8.6,-6.6)),('I',[('telIg',[515,525,535])],(-8.6,-6.6)),('K0',[('telK0',[608,620,632])],(-8.6,-6.4)),('K1',[('telK1',[620,632,645])],(-8.6,-6.4)),('G2',[('telG2',[436,440,446])],(-7.8,-6))):
        L=sum([charge(n,F) for n,F in G],[]); best=min(((cout((Y,b),L),Y,b) for Y in np.arange(Y0[0],Y0[1],.06) for b in np.arange(-.16,.17,.04)),key=lambda t:t[0]); z=minimize(cout,best[1:],args=(L,),method='Nelder-Mead',options=dict(xatol=.002,fatol=1e-5,initial_simplex=[[best[1],best[2]],[best[1]+.05,best[2]],[best[1],best[2]+.03]])); z0=min((minimize(lambda q:cout((q[0],0),L),[Y],method='Nelder-Mead',options=dict(xatol=.003,initial_simplex=[[Y],[Y+.06]])) for Y in (best[1],best[1]-.2,best[1]+.2)),key=lambda t:t.fun)
        print(nom,'avec pente : Y %.3f b %.3f corr %.3f'%(z.x[0],z.x[1],1-z.fun),'| sans pente : Y %.3f corr %.3f'%(z0.x[0],1-z0.fun),flush=True)
