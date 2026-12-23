import json,sys,numpy as np; sys.path.insert(0,'/tmp/w/mp'); import os; os.chdir('/tmp/w/mp')
import lab; os.chdir('/tmp/w')
A=json.load(open('app.json')); BT=A['beats'][:33]; BT[32]=A['first']['seg'][1]; F=lab.F
Q={}
for k in '123':
  R=F[k]; _,v=lab.vis(R); q=[]
  sh=np.median([r['sharp'] for r in R if 'sharp' in r])
  for r,m in zip(R,v):
    down=np.clip((32-r.get('pitch',40))/18,0,1); side=np.clip((50-abs(r.get('yaw',50)))/25,0,1); s=np.clip(r.get('sharp',0)/(.7*sh),.3,1)
    q.append(m*(.55+.25*down+.1*side+.1*s))
  Q[int(k)]=np.array(q)
def fr(k,a,b): return Q[k][int(round(a*10)):max(int(round(a*10))+1,int(round(b*10)))]
WQ=float(os.environ.get("WQ","1"))
END={1:7,2:32,3:32}
def score(k,i,j):
  f=fr(k,BT[i],BT[j]); s=.65*f.mean()+.35*np.sort(f)[:max(1,len(f)//4)].mean()
  land=fr(k,BT[i],BT[i]+.3).mean()
  return WQ*((j-i)*s+ (.8 if i else 3)*land)
def plan(seed,ncut):
  rng=np.random.default_rng(seed); best=None
  J={(i,j):(.9 if j-i==4 and i%4==0 else .5 if (j-i)%2==0 and i%2==0 else -1.0 if (j-i)>1 else -1.4)-(1.5 if j-i>6 else 0)-(.6 if j-i==1 else 0) for i in range(32) for j in range(i+1,min(33,i+9))}
  N={(k,i):rng.normal(0,.7) for k in(1,2,3) for i in range(32)}
  SC={(k,i,j):score(k,i,j)+J[i,j]+N[k,i] for k in(1,2,3) for (i,j) in J if j<=END[k]}
  for lam in np.linspace(-.6,.6,13):
    D={(0,0,0):(0,None)}
    lay=[{} for _ in range(ncut+1)]; lay[0][(0,0)]=(0,None)
    for n in range(ncut):
      for (i,p),(v,_) in lay[n].items():
        for j in range(i+1,min(33,i+9)):
          for k in(1,2,3):
            if k==p or (k,i,j) not in SC: continue
            w=v+SC[k,i,j]+(lam*(j-i) if k==2 else -lam*(j-i) if k==3 else .25*(j-i))
            if (j,k) not in lay[n+1] or w>lay[n+1][j,k][0]: lay[n+1][j,k]=(w,(i,p))
    ends=[(lay[ncut][32,k][0],k) for k in(1,2,3) if (32,k) in lay[ncut]]
    if not ends: continue
    st=(32,max(ends)[1]);cu=[]
    for n in range(ncut,0,-1): pr=lay[n][st][1]; cu.append((BT[pr[0]],BT[st[0]],st[1]));st=pr
    cu=cu[::-1]; use={k:sum(b-a for a,b,t in cu if t==k)/BT[32] for k in(1,2,3)}
    real=sum((fr(t,a,b).sum()) for a,b,t in cu)/40+.0 -3*max(0,.33-min(use[2],use[3]))-(.15 if use[1]<.05 else 0)
    if best is None or real>best[0]: best=(real,cu,use)
  return best[1]
def hand(cu):
  hid=0;land=0;n=0
  for a,b,k in cu:
    B=set(lab.bad.get(str(k),[]))
    for i in range(61):
      if a<=i/5<b: n+=1; hid+= i in B
    if a: land+= int(np.ceil(a*5)) in B
  return hid/n,land
def rep(cu): h,l=hand(cu); return dict(hidden=round(h*100),land=l,cuts=len(cu)-1,use=[round(sum(b-a for a,b,t in cu if t==k)/BT[32]*100) for k in(1,2,3)])
if __name__=='__main__':
  a0=A['first']['cuts']; print('avant',rep(a0))
  a1=plan(1,len(a0)); print('apres',rep(a1)); print([(round(a,2),round(b,2),k) for a,b,k in a1])
  X=[rep(c) for c in A['seeds']]; Y=[rep(plan(s+1,len(c))) for s,c in enumerate(A['seeds'])]
  for n,Z in(('app',X),('voit',Y)): print(n,'hidden%',np.mean([z['hidden'] for z in Z]),'range',min(z['hidden'] for z in Z),max(z['hidden'] for z in Z),'land',np.mean([z['land'] for z in Z]),'cuts',np.mean([z['cuts'] for z in Z]),'use',np.mean([z['use'] for z in Z],0).round())
  print('better on',sum(y['hidden']<x['hidden'] for x,y in zip(X,Y)),'equal',sum(y['hidden']==x['hidden'] for x,y in zip(X,Y)),'/60; distinct',len({str(plan(s,10)) for s in range(1,31)}),'/30')
  json.dump(dict(avant=a0,apres=a1),open('cuts.json','w'))
