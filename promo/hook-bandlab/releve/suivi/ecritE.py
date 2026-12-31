# recale les trajectoires des étiquettes sur le suivi fin : ecritE.py plan suivi.json
import json,numpy as np,sys,shutil,os
P,S=sys.argv[1],json.load(open(sys.argv[2])); F='/home/user/stalak/promo/hook-bandlab/assets/vol.json'
if not os.path.exists('/tmp/vol-avant.json'): shutil.copy(F,'/tmp/vol-avant.json')
V=json.load(open(F)); smin=.22
for n,o in enumerate(V[P]):
    r=S.get(str(n)); 
    if not r: continue
    old=np.array(o['v'][:len(r)],float); new=np.array([p[:4] for p in r]); note=np.array([p[4] for p in r]); gain=note-np.array([p[5] for p in r]); ok=(note>=smin)&(gain>=0); d=new-old; k=np.arange(len(r))
    if ok.sum()<3: continue
    off=np.stack([np.interp(k,k[ok],d[ok,c]) for c in range(4)],1); m=off.copy()
    for i in range(1,len(k)-1): m[i]=np.median(off[i-1:i+2],0)
    s=m.copy()
    for i in range(1,len(k)-1): s[i]=(m[i-1]+2*m[i]+m[i+1])/4
    fin=len(k)-1; q=np.clip((fin-k)/2.,0,1)[:,None]; s=s*np.where(k[:,None]>fin-2,q,1) # à la fin, la case du téléphone décide
    a0=int(np.argmax(ok)); 
    if P=='B': a0=int(np.argmax(note>=.2))
    v=(old+s); rest=o['v'][len(r):]; o['v']=[[round(float(x),1) for x in p] for p in v[a0:]]+rest; o['a']+=a0
    print(n,'départ',o['a'],'images',len(o['v']),'max écart',np.round(np.abs(s).max(0),1))
json.dump(V,open(F,'w'),separators=(',',':'))
