import sys; sys.path.insert(0,'/tmp')
from globale import *
exec(open('/tmp/fit17.py').read().split("T=[]; res={}")[0].split("from globale import *")[1])
T=[]; res={}; prec=None
for f,g in ((588,(485,1085,.3,.1,.1)),(589,(495,1115,.75,.15,-.05)),(590,(508,1140,1.02,.2,-.1)),(591,(518,1155,1.3,.2,-.15))):
    c=cible(f,box,(490,1100) if f<590 else (510,1150)); rng=np.random.default_rng(f); g=np.array(g,float)
    def cout(q): im=cp(peintW(17,q[0],q[1],Rzyx(*q[2:5]),.95,box),f); a=im>0; b=c>0; i=a&b&(c!=9); return ((a!=b).sum()+.7*((im!=c)&i).sum())/max(1,b.sum())+2*max(0,abs(q[2]-g[2])-.35)+2*max(0,abs(q[3])-.6)+2*max(0,abs(q[4])-.6)
    lot=sorted(((cout(q),k,q) for k,q in ((k,g+rng.normal(size=5)*[14,18,.3,.25,.25]) for k in range(2500))),key=lambda t:t[0]); out=[]
    for s,_,q in lot[:6]: r=minimize(cout,q,method='Nelder-Mead',options=dict(initial_simplex=np.array([q]+[q+np.array([6,6,.15,.15,.15])*np.eye(5)[j] for j in range(5)]),maxiter=400,xatol=1e-3,fatol=1e-5)); out.append((r.fun,r.x))
    out.sort(key=lambda t:t[0])
    for s,q in out[:3]: print(f,'%.3f'%s,np.round(q,3)); T.append(np.vstack([PAL[c],PAL[cp(peintW(17,q[0],q[1],Rzyx(*q[2:5]),.95,box),f)]]))
cv2.imwrite('/tmp/v/f17.jpg',np.hstack(T)[::2,::2])
