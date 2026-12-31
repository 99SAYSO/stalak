import numpy as np,itertools
S=np.load('/tmp/pousT.npy'); F=list(range(314,321)); th=np.arange(360.)
def fit(K,w,F0=(314,315,316,317,318)):
    X=[];Y=[]
    for i,f in enumerate(F):
        if f not in F0: continue
        k=np.isfinite(S[i])&(((th>12)&(th<168))|(th>190)&(th<215)|(th>330)); t=np.radians(th[k]+w*(f-316)); X.append(np.concatenate([np.stack([np.cos(q*t),np.sin(q*t)],1) for q in K]+[np.eye(len(F0))[[F0.index(f)]*k.sum()]],1)); Y.append(np.clip(S[i][k],-.25,.25))
    X=np.concatenate(X);Y=np.concatenate(Y); c,*_=np.linalg.lstsq(X,Y,rcond=None); r=Y-X@c; return 1-r.var()/Y.var(),c
for w in (1.6,1.8,2.,2.2,2.4): print('rotation',w,round(fit((13,14,30,31),w)[0],3))
best=[]
for a in (12,13): 
    for b in (14,15,16):
        for c in (29,30,31):
            for d in (31,32,33):
                if d>c: best.append((round(fit((a,b,c,d),2.)[0],3),(a,b,c,d)))
print(sorted(best)[-6:])
K=(13,14,30,31); v,c=fit(K,2.); print(v,[(k,round(float(np.hypot(c[2*i],c[2*i+1])),3),round(float(np.degrees(np.arctan2(-c[2*i+1],c[2*i]))),1)) for i,k in enumerate(K)])
for f in F: print(f,round(fit(K,2.,(f,))[0],2),[(k,round(float(np.hypot(*fit(K,2.,(f,))[1][2*i:2*i+2])),3)) for i,k in enumerate(K)])
print('--- phases par image')
P={k:[] for k in K}
for f in (314,315,316,317,318,319):
    v,c=fit(K,0.,(f,)); 
    for i,k in enumerate(K): P[k].append(np.degrees(np.arctan2(-c[2*i+1],c[2*i])))
from numpy import unwrap
for k in K:
    p=np.array(P[k]); 
    # déroulage guidé par 2 degrés par image
    g=[(p[i]+360*round((p[0 if False else 2]+k*2.*(i-2)-p[i])/360)) for i in range(6)]; a,b=np.polyfit(np.arange(314,319)-316,g[:5],1); print(k,'phases',np.round(g,0),'pente %.1f par image, à 316: %.1f'%(a,b))
def modele(w,F0=(314,315,316,317,318)): # vitesses propres
    X=[];Y=[]
    for i,f in enumerate(F):
        if f not in F0: continue
        k=np.isfinite(S[i])&(((th>12)&(th<168))|(th>190)&(th<215)|(th>330)); t=np.radians(th[k]); X.append(np.concatenate([np.stack([np.cos(q*t+np.radians(u*(f-316))),np.sin(q*t+np.radians(u*(f-316)))],1) for q,u in zip(K,w)]+[np.eye(len(F0))[[F0.index(f)]*k.sum()]],1)); Y.append(np.clip(S[i][k],-.25,.25))
    X=np.concatenate(X);Y=np.concatenate(Y); c,*_=np.linalg.lstsq(X,Y,rcond=None); r=Y-X@c; return 1-r.var()/Y.var(),c
from scipy.optimize import minimize
b=max((( lambda s:(-s.fun,s.x))(minimize(lambda w:-modele(w)[0],[a,b2,c2,d],method='Nelder-Mead',options=dict(maxiter=150))) for a in (20,28) for b2 in (24,32) for c2 in (55,) for d in (50,70)),key=lambda t:t[0]); v,c=modele(b[1]); print('vitesses',b[1].round(1),'part expliquée',round(b[0],3),[(k,round(float(np.hypot(c[2*i],c[2*i+1])),3),round(float(np.degrees(np.arctan2(-c[2*i+1],c[2*i]))),1)) for i,k in enumerate(K)])
