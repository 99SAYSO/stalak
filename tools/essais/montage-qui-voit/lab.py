import json,numpy as np
F=json.load(open('f2_normal.json'))
bad={'2':[0,1,5,9,10,11,24,25,26,27,39,40,52,53,55,56,57,58],'3':[9,23,24,25,36,44,45,46,50,51,52,53,54,58,59,60]}
edge={'2':[2,23,28,29,30,38,42,43,44,45,54,59],'3':[22,26,42,43,47,48,56,57]}
def n(v): v=np.array(v,float);v-=v.mean();return v/(np.linalg.norm(v)+1e-6)
def vis(R):
  L=[r for r in R if 'lo' in r]; X=np.array([n(r['lo']) for r in L]);T=n(np.median(X,0))
  for _ in range(5): c=X@T;T=n(np.median(X[c>=np.quantile(c,.5)],0))
  it=iter(X@T); raw=np.array([np.clip((next(it)-.15)/.35,0,1) if 'lo' in r else 0. for r in R])
  p=np.pad(raw,1,'edge'); return raw,np.median([p[:-2],p[1:-1],p[2:]],0)
if __name__=='__main__':
  tot=[0,0,0,0]
  for k in '23':
    raw,s=vis(F[k]); 
    fn=[];fp=[]
    for i in range(61):
      if i in edge[k]: continue
      g=s[2*i]>=.5; b=i in bad[k]
      if b and g: fn.append(i)
      if not b and not g: fp.append(i)
      tot[0]+=b; tot[1]+=b and not g; tot[2]+=not b; tot[3]+=(not b) and g
    print(k,'hidden missed',fn,'false alarms',fp)
  print('hidden caught %d/%d, clear ok %d/%d'%(tot[1],tot[0],tot[3],tot[2]))
