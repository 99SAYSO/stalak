import sys
cote,QUOI=sys.argv[1],sys.argv[2]; sys.argv=['x',cote,'rien']
src=open('/tmp/telI.py').read().split("K=dict(")[0]; exec(src)
quoi=QUOI; T={s:lire1(525,m,s)[0] for s in (6,2.5)}
rot0=dict(g=[-.005,.45,.061],d=[.015,-.372,-.052])[cote]
S={'x':[518,517,516,515,514,513,512,511,510],'y':[501,500,499,498,497,496],'z':[501,502,503,504,505,506,507,508,509]}[quoi]
dep=dict(g={'x':[-4.04,-1.145,-3.8],'y':[-3.85,-1.2,-5.2],'z':[-3.85,-1.2,-5.2]},d={'x':[4.73,-1.44,-4.1],'y':[4.75,-1.4,-6],'z':[4.75,-1.4,-6]})[cote][quoi]
prev=[]; out={}
def cale(n,g,rot):
    v0=np.array(g,float)
    for s in (6,2.5):
        def e(x):
            v,ok=lire1(n,np.r_[x,rot],s); q=ok
            a,b=np.polyfit(T[s][q],v[q],1) if q.sum()>40 else (1,0); a=min(max(a,.6),1.5); r=np.where(q,(v-a*T[s]-b)/12,0); return np.r_[np.sqrt(np.log1p(r*r/2)*2)*np.sign(r),.15*(x-np.array(g))]
        v0=least_squares(e,v0,diff_step=1e-3,x_scale=[1,1,2]).x
    v,ok=lire1(n,np.r_[v0,rot],2.5); a,b=np.polyfit(T[2.5][ok],v[ok],1); return v0,float(np.median(np.abs(v-a*T[2.5]-b)[ok])),int(ok.sum())
for i,n in enumerate(S):
    if i==0: # plusieurs départs
        best=None
        for dz in ((0,) if quoi=='x' else (-1.2,0,1.2)):
            for dx in ((0,) if quoi=='x' else (-.4,0,.4)):
                r=cale(n,np.array(dep)+[dx,0,dz],rot0)
                if best is None or r[1]<best[1]: best=r
        r=best
    else:
        g=prev[-1] if len(prev)<2 else prev[-1]+.6*(prev[-1]-prev[-2]); r=cale(n,g,rot0)
    prev.append(r[0]); out[n]=[*r[0],*rot0]; print(n,np.round(r[0],3).tolist(),'ecart',round(r[1],1),'vus',r[2],np.round(np.array(pts(np.r_[r[0],rot0],phD.C)).T).astype(int).tolist(),flush=True)
    json.dump({k:list(map(float,v)) for k,v in out.items()},open(f'telI_{cote}_{quoi}.json','w'))
