# affine la pose du logo d'après ses quatre côtés (filet clair), image par image, puis lisse un peu
import sys; sys.path.insert(0,'/tmp')
import rect; from rect import *; from cotes import SEG,mesure
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d
U0={'droite':3.656,'gauche':3.669,'haut':3.669,'bas':3.656}
def pts(seg,u):
    nom,(a,b,c,d)=seg; t=(c+d)/2 if nom in('droite','gauche') else (a+b)/2; s=1 if nom in('droite','haut') else -1
    return ([s*u,t,.6545],[0,1e-2,0]) if nom in('droite','gauche') else ([t,s*u,.6545],[1e-2,0,0])
def proj(m,P):
    R=rot(*m[3:6]); p=np.array(m[:3])-R@np.array([0,0,.655]); p[1]+=.06*(D-m[2])/D; W=(np.asarray(P,float)*[1.017,1.022,1])@R.T+p; s=D/(D-W[:,2]); return np.stack([(W[:,0]*s*100+540)/1.5,(960-W[:,1]*s*100)/1.5],1)
def corrige(n,L):
    k='icJ' if n>300 else 'icA'; m0=np.array(MV[k]['v'][n-MV[k]['a']][:6],float); M=mesure('/tmp/rh/%04d.png',n)[:,0]; S=[];N=[];Q=[]
    for seg,u in zip(SEG,M):
        if not np.isfinite(u) or not 3.5<u<3.8: continue
        p,t=pts(seg,u); a,b=proj(m0,[p,np.add(p,t)]); v=(b-a)/np.linalg.norm(b-a); S.append(a); N.append([v[1],-v[0]]); Q.append(pts(seg,U0[seg[0]])[0])
    S,N,Q=map(np.array,(S,N,Q)); w=np.array([.03,.03,.12,.012,.012,.006])
    f=lambda d: np.r_[((proj(m0+d,Q)-S)*N).sum(1)/.7, d/w]
    r=least_squares(f,np.zeros(6),loss='soft_l1',x_scale=w); return r.x,np.abs(f(np.zeros(6))[:len(S)]*.7).mean(),np.abs(f(r.x)[:len(S)]*.7).mean()
if __name__=='__main__':
    for k,a,b in (('icA',0,56),('icJ',538,586)):
        R=[corrige(n,None) for n in range(a,b)]; d=np.array([r[0] for r in R]); print(k,'écart moyen des côtés (px) avant %.2f après %.2f'%(np.mean([r[1] for r in R]),np.mean([r[2] for r in R]))); print(np.round(d[::6],4))
        np.save('/tmp/corr_%s.npy'%k,d)
