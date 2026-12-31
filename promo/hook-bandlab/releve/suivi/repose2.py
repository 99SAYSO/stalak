import sys; sys.path.insert(0,'/tmp')
from repose import *
def reste(m,n,S,N,Q): return np.abs(((proj(m,Q)-S)*N).sum(1)).mean()
MVN=json.load(open('/tmp/mouv-avant-bords.json')); P0=sys.argv[1:]
for k,a,b in (('icA',0,81),('icJ',539,586)):
    D_=[];O=[];av=[]
    for n in range(a,b):
        try: x,e0,e1=corrige(n,None)
        except Exception as ex: x,e0,e1=np.full(6,np.nan),np.nan,np.nan
        D_.append(x);O.append((e0,e1))
    d=np.array(D_); O=np.array(O); ok=np.isfinite(d).all(1)&(O[:,1]<.8); 
    for j in range(6): d[:,j]=np.interp(np.arange(len(d)),np.where(ok)[0],d[ok,j])
    # valeurs aberrantes : écart à la médiane glissante
    med=np.array([np.median(d[max(0,i-3):i+4],0) for i in range(len(d))]); mad=np.array([.02,.02,.08,.01,.01,.006]); bad=(np.abs(d-med)>2.5*mad).any(1); print(k,'images écartées',np.where(bad)[0]+a,'mauvaises',np.where(~ok)[0]+a)
    for j in range(6): d[:,j]=np.interp(np.arange(len(d)),np.where(~bad)[0],d[~bad,j])
    s=gaussian_filter1d(d,1.1,axis=0,mode='nearest')
    m=np.array([v[:6] for v in MVN[k]['v']],float)[a-MVN[k]['a']:b-MVN[k]['a']]
    e=[]
    for i,n in enumerate(range(a,b)):
        M=mesure('/tmp/rh/%04d.png',n)[:,0]; S=[];N=[];Q=[]
        for seg,u in zip(SEG,M):
            if not np.isfinite(u) or not 3.5<u<3.8: continue
            p,t=pts(seg,u); A,B=proj(m[i],[p,np.add(p,t)]); v=(B-A)/np.linalg.norm(B-A); S.append(A); N.append([v[1],-v[0]]); Q.append(pts(seg,U0[seg[0]])[0])
        if len(S)>5: S,N,Q=map(np.array,(S,N,Q)); e.append((n,reste(m[i],n,S,N,Q),reste(m[i]+s[i],n,S,N,Q)))
    e=np.array(e); print(k,'écart moyen avant %.2f, après lissage %.2f px'%(e[:,1].mean(),e[:,2].mean()),'pires',[(int(q[0]),round(q[2],2)) for q in e[np.argsort(-e[:,2])][:6]]); print(np.round(s[::8],3))
    for i,n in enumerate(range(a,b)): MVN[k]['v'][n-MVN[k]['a']][:6]=[round(float(v),5) for v in m[i]+s[i]]
json.dump(MVN,open('/tmp/mouv-apres-bords.json','w'),separators=(',',':'))
