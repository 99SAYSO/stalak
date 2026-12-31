import sys
cote=sys.argv[1]; sys.argv=['x',cote,'x']
src=open('/tmp/telI2.py').read().split("S={'x'")[0]; exec(src)
import json
def cale6(n,g,p=(0,0,.1,2,2,2),bl=(6,2.5)):
    v0=np.array(g,float)
    for s in bl:
        def e(x):
            v,ok=lire1(n,x,s); a,b=np.polyfit(T[s][ok],v[ok],1) if ok.sum()>40 else (1,0); a=min(max(a,.6),1.5); r=np.where(ok,(v-a*T[s]-b)/12,0); return np.r_[np.sqrt(np.log1p(r*r/2)*2)*np.sign(r),np.array(p)*(x-np.array(g))]
        v0=least_squares(e,v0,diff_step=1e-3,x_scale=[1,1,2,.2,.2,.1]).x
    v,ok=lire1(n,v0,2.5); a,b=np.polyfit(T[2.5][ok],v[ok],1); return float(np.mean(np.abs(v-a*T[2.5]-b)[ok])),v0,int(ok.sum())
if cote=='d':
    dep=[]
    for q in ([[538,463],[757,485],[701,978],[490,945]],[[538,463],[768,486],[712,985],[492,955]]):
        dep.append(least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),[4.9,-1.3,-6,0,-.3,-.1]).x)
    S=(497,496,498,499,500,501)
else:
    B=json.load(open('telI_g_y.json')); dep=[np.array(B['497']),np.array(B['497'])+[0,0,0,0,-.15,0]]; S=(497,496,498,499,500,501)
print([np.round(d,2).tolist() for d in dep]); out={}
for n in S:
    c=dep if n==497 else ([np.array(out[497])+[0,0,-1,0,0,0]] if n==496 else [np.array(out[497])+[0,0,.8,0,0,0]] if n==498 else [np.array(out[n-1])+[0,0,.5,0,0,0]])
    r=min((cale6(n,g) for g in c),key=lambda q:q[0]); out[n]=list(map(float,r[1])); print(n,np.round(r[1],3).tolist(),'ecart',round(r[0],1),'vus',r[2],np.round(np.array(pts(r[1],phD.C)).T).astype(int).tolist(),flush=True)
    json.dump(out,open(f'telI_{cote}_6.json','w'))
