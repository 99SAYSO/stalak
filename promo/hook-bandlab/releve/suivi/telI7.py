import sys
cote,part=sys.argv[1],sys.argv[2]; sys.argv=['x',cote,'x']
src=open('/tmp/telI2.py').read().split("quoi=QUOI")[0].replace("m=least_squares(lambda m:","m_=least_squares(lambda m:"); src=src.replace("print('525',np.round(m,3),np.round(np.array(pts(m,phD.C)).T,1).tolist())",""); exec(src)
import json
m=np.array(dict(g=[-4.038,-1.124,-3.681,-.086,.323,.094],d=[4.302,-1.522,-3.875,-.005,-.665,-.11])[cote]); T={s:lire1(525,m,s)[0] for s in (6,2.5)}
def cale6(n,g,p):
    v0=np.array(g,float)
    for s in (6,2.5):
        def e(x):
            v,ok=lire1(n,x,s); a,b=np.polyfit(T[s][ok],v[ok],1) if ok.sum()>40 else (1,0); a=min(max(a,.6),1.5); r=np.where(ok,(v-a*T[s]-b)/12,0); return np.r_[np.sqrt(np.log1p(r*r/2)*2)*np.sign(r),np.array(p)*(x-np.array(g))]
        v0=least_squares(e,v0,diff_step=1e-3,x_scale=[1,1,2,.2,.2,.1]).x
    v,ok=lire1(n,v0,2.5); a,b=np.polyfit(T[2.5][ok],v[ok],1); return float(np.mean(np.abs(v-a*T[2.5]-b)[ok])),v0,int(ok.sum())
S={'a':[527,530,533,537],'b':[522,519,517,516,515,514,513,512,511,510],'c':[497,496,498,499,500,501]}[part]
out={} if part=='c' else {525:m.tolist()}; prev=[] if part=='c' else [m]
for i,n in enumerate(S):
    if part=='c' and i==0: g=np.array(dict(g=[-3.65,-1.25,-8.1,-.05,.28,.065],d=[4.827,-1.329,-7.099,.003,-.644,-.118])[cote])
    elif part=='c' and n==498: g=np.array(out[497])+[0,0,.9,0,0,0]
    elif part=='c': g=np.array(out[S[i-1]])+[0,0,-1 if n==496 else .5,0,0,0]
    else: g=prev[-1].copy()
    plein=(part!='b' or n>517) and not(cote=='d' and 499<=n<=509)
    r=cale6(n,g,(0,0,.05,4,4,4) if plein else (.02,.02,.05,60,60,60)); out[n]=list(map(float,r[1])); prev.append(r[1]); print(n,np.round(r[1],3).tolist(),'ecart',round(r[0],1),'vus',r[2],np.round(np.array(pts(r[1],phD.C)).T).astype(int).tolist(),flush=True)
    json.dump(out,open(f'tI7_{cote}_{part}.json','w'))
