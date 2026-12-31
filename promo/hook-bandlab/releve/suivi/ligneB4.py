import sys; sys.path.insert(0,'/tmp'); from ligneB import *
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import savgol_filter,medfilt
h=9.9*.972; w=4.78; R=json.load(open('/tmp/ligneB.json')); N=[r[0] for r in R]; X=np.array([r[1][:6] for r in R]); E=np.array([r[2] for r in R])
def recale(a):
    n,ang,x0=a; x=np.array(x0,float)
    for L in (12,7,4,4):
        P,NN,d,f=mesure(n,np.r_[x,ang],w,h,L); ok=f>6; m=np.r_[x,ang]; p0=ecran(m,P); q=ecran(m,P+NN*.02); u=(q-p0)/np.linalg.norm(q-p0,axis=1)[:,None]; c=p0+u*d[:,None]; po=np.sqrt(np.minimum(f,30)/30)*ok
        x=least_squares(lambda v:((ecran(np.r_[v,ang],P)-c)*u).sum(1)*po,x,loss='soft_l1',f_scale=max(.6,L/8)).x
    P,NN,d,f=mesure(n,np.r_[x,ang],w,h,4); ok=f>6; return x,float(np.sqrt(np.mean(np.clip(d[ok],-3,3)**2))),float(ok.mean())
if __name__=='__main__':
    A=X.copy(); i0=N.index(125)
    for n in (126,127,128):
        t=(n-125)/4; j=N.index(n); A[j]=A[i0]*(1-t)+A[N.index(129)]*t
    # essai libre autour de l'interpolation
    for n in (126,127,128):
        j=N.index(n); y,e,o=ajuste(n,A[j],w,h,larg=(9,6,4)); print('libre',n,np.round(y[:6],3),round(e,2))
        if e<1.0 and abs(y[3]+.12)<.07: A[j]=y[:6]
    G=A.copy(); c=N.index(129)
    for i in (3,4,5):
        v=medfilt(np.pad(A[:,i],2,'edge'),5)[2:-2]; bad=np.abs(v-A[:,i])>(.01 if i<5 else .004); a=np.where(bad,v,A[:,i]); G[:,i]=savgol_filter(a,7,2)
    with ProcessPoolExecutor(4) as ex: Q=list(ex.map(recale,[(n,G[i,3:],G[i,:3]) for i,n in enumerate(N)]))
    for i,q in enumerate(Q): G[i,:3]=q[0]
    np.save('/tmp/telB-neuf.npy',G)
    for i,n in enumerate(N): print(n,' '.join(f'{v:7.3f}' for v in G[i]),f'{Q[i][1]:.2f}')
