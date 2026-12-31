import json,numpy as np,sys
from scipy.optimize import least_squares
from scipy.signal import savgol_filter, medfilt
sys.path.insert(0,'/tmp'); from eccB import rot,D,F
P='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'
def jac(m,g=(1,1)):
    R=rot(*m[3:]); c=np.array(m[:3])
    def pr(p): return np.array([360+F*p[0]/(D-p[2]),640-F*p[1]/(D-p[2])])
    e=1e-3; o=pr(c); return o,np.stack([(pr(c+R[:,0]*e*g[0])-pr(c-R[:,0]*e*g[0]))/(2*e),(pr(c+R[:,1]*e*g[1])-pr(c-R[:,1]*e*g[1]))/(2*e)],1)
def refaire(piste,g,g0=(1,1),fen=5,cmin=.975,dernier=None):
    MV=json.load(open(P)); T=MV[piste]; a=T['a']; V=np.array(T['v']); S={r['n']:r for r in json.load(open(f'/tmp/ecc-{piste}.json')) if r['c']>cmin}
    N=np.arange(a,a+len(V)); W=[]; Q=[]
    ok=[n for n in N if n in S]
    # tout exprimer en correction (matrice et décalage), lissée dans le temps puis appliquée à la pose actuelle
    M=np.array([np.array(S[n]['W']).ravel() for n in ok]); C=np.array([S[n]['d'] for n in ok]); O=np.array([S[n]['o'] for n in ok])
    J=np.array([(np.array(S[n]['W'])@jac(V[n-a],g0)[1]).ravel() for n in ok]) # jacobien de l'original
    X=np.array([np.array(S[n]['o'])+S[n]['d']+np.array(S[n]['W'])@(jac(V[n-a])[0]-S[n]['o']) for n in ok]) # centre de l'original
    A=np.concatenate([J,X],1); A=np.stack([np.interp(N,ok,A[:,i]) for i in range(6)],1)
    B=A.copy()
    for i in range(6): r=A[:,i]; m=medfilt(r,5); s=np.abs(r-m); r=np.where(s>4*np.median(s)+1e-6,m,r); r[:2]=A[:2,i]; r[-2:]=A[-2:,i]; B[:,i]=savgol_filter(r,fen,2)
    out=[]; m0=V[0].copy()
    for i in range(len(N)):
        def f(p): o,j=jac(p,g); return np.concatenate([(j.ravel()-B[i,:4])*1.0,(o-B[i,4:])*.6])
        r=least_squares(f,V[i] if i==0 else .5*V[i]+.5*out[-1],method='lm',xtol=1e-10); out.append(r.x)
    return a,V,np.array(out),B
if __name__=='__main__':
    a,V,U,B=refaire('icB',(1.005,1.007))
    for i in range(0,len(V),4): print(a+i,'avant',np.round(V[i],3),'après',np.round(U[i],3))
    np.save('/tmp/icB-neuf.npy',U)
def finir(piste,g,fen=9,frot=15,g0=(1,1),**k):
    a,V,U,B=refaire(piste,g,g0,fen=fen,**k); W=U.copy()
    for i in (3,4,5): W[:,i]=savgol_filter(medfilt(np.pad(U[:,i],4,'edge'),7)[4:-4],frot,2)
    a,V,_,B=refaire(piste,g,g0,fen=5,**k); out=[]
    for i in range(len(W)): # orientation lissée : on ne recale que la position et la profondeur
        def f(p): o,j=jac(np.r_[p,W[i,3:]],g); return np.concatenate([(j.ravel()-B[i,:4]),(o-B[i,4:])*.6])
        out.append(least_squares(f,W[i,:3],method='lm').x)
    W[:,:3]=np.array(out); W[:,2]=savgol_filter(W[:,2],5,2); return a,V,W
