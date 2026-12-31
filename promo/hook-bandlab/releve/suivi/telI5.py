src=open('/tmp/telI2.py').read().split("S={'x'")[0].replace("cote,QUOI=sys.argv[1],sys.argv[2]","cote,QUOI='d','x'"); exec(src)
import json
def cale(n,g,p=.0):
    v0=np.array(g,float)
    for s in (6,2.5):
        def e(x):
            v,ok=lire1(n,np.r_[x,rot0],s); a,b=np.polyfit(T[s][ok],v[ok],1) if ok.sum()>40 else (1,0); a=min(max(a,.6),1.5); r=np.where(ok,(v-a*T[s]-b)/12,0); return np.r_[np.sqrt(np.log1p(r*r/2)*2)*np.sign(r),p*(x-np.array(g))]
        v0=least_squares(e,v0,diff_step=2e-3,x_scale=[1,1,2]).x
    v,ok=lire1(n,np.r_[v0,rot0],2.5); a,b=np.polyfit(T[2.5][ok],v[ok],1); return float(np.mean(np.abs(v-a*T[2.5]-b)[ok])),v0,int(ok.sum())
prev=None; out={}
for n in (497,496,498,499,500):
    if n==498: prev=out[497][:3]
    c=[[x,-1.25,z] for z in (-6.6,-5.8) for x in (4.85,5.05)] if prev is None else [np.array(prev)+[0,0,dz] for dz in ((-.8,-.3) if n==496 else (.0,.4))]
    r=min((cale(n,g) for g in c),key=lambda q:q[0]); prev=r[1]; out[n]=[*map(float,prev),*rot0]
    print(n,np.round(prev,3).tolist(),'ecart',round(r[0],1),'vus',r[2],np.round(np.array(pts(np.r_[prev,rot0],phD.C)).T).astype(int).tolist(),flush=True)
    json.dump(out,open('telI_d_w.json','w'))
