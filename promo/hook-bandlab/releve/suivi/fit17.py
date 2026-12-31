import sys; sys.path.insert(0,'/tmp')
from globale import *
box=[380,980,640,1200]
LIG={589:((430,1151.5),(576,1171.5)),590:((433,1151.5),(579,1175)),591:((443,1153),(560,1175)),588:((400,1190),(560,1198))}
def cp(im,f):
    (xa,ya),(xb,yb)=LIG[f]; xx=(np.arange(im.shape[1])/K+box[0]); yy=(np.arange(im.shape[0])/K+box[1])[:,None]; return np.where(yy>ya+(yb-ya)*(xx-xa)/(xb-xa),0,im)
T=[]; res={}
P={17:[491,1100,Rzyx(.6,.1,-.1),.98]}
for f in (588,589,590,591):
    c=cible(f,box,(490,1100) if f<590 else (510,1150)); x,y,R0,e=P[17]; lot=[]; rng=np.random.default_rng(f)
    def cout(p): im=cp(peintW(17,p[0],p[1],p[2],p[3],box),f); a=im>0; b=c>0; i=a&b&(c!=9); return ((a!=b).sum()+.7*((im!=c)&i).sum())/max(1,b.sum())
    for k in range(2500):
        v=rng.normal(size=3); v=v/np.linalg.norm(v)*(1.1 if f==588 else .8)*rng.random()**.5; p=[x+rng.normal()*14,y+rng.normal()*16,Rv(v)@R0,.95]; lot.append((cout(p),k,p))
    lot.sort(key=lambda t:t[0]); out=[]
    for s,_,p in lot[:8]:
        def ob(q): return cout([q[0],q[1],Rv(q[2:5])@p[2],p[3]*(1+q[5])])+.4*max(0,abs(p[3]*(1+q[5])-.97)-.06)
        p0=np.array([p[0],p[1],0,0,0,0.]); pas=np.array([6,6,.15,.15,.15,.03]); r=minimize(ob,p0,method='Nelder-Mead',options=dict(initial_simplex=np.array([p0]+[p0+pas*np.eye(6)[j] for j in range(6)]),maxiter=400,xatol=1e-3,fatol=1e-5)); q=r.x; out.append((r.fun,[q[0],q[1],Rv(q[2:5])@p[2],p[3]*(1+q[5])]))
    out.sort(key=lambda t:t[0])
    for s,q in out[:3]: print(f,'%.3f'%s,round(q[0],1),round(q[1],1),np.round(eul(q[2]),3),round(q[3],3)); T.append(np.vstack([PAL[c],PAL[cp(peintW(17,q[0],q[1],q[2],q[3],box),f)]]))
    P[17]=out[0][1]; res[f]=[f,float(P[17][0]),float(P[17][1])]+[float(a) for a in eul(P[17][2])]+[float(P[17][3])]
cv2.imwrite('/tmp/v/f17.jpg',np.hstack(T)[::2,::2]); json.dump(res,open('/tmp/f17.json','w'))
