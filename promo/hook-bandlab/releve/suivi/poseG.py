# écrit les poses ajustées des plans G et G2 dans mouv.json
import json,numpy as np
from scipy.ndimage import gaussian_filter1d
F='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'; V=json.load(open(F)); R=json.load(open('/tmp/ajG.json'))
g=np.array(R['telG'])[:,:6]; n=len(g); f=np.arange(n)
x=np.interp(f,[0,23,25],[-.0205,-.0205,-.02]); ok=f<=22; p=np.polyfit(f[ok],g[ok,0],2); x[ok]=np.polyval(p,f[ok]); x[23:]=[-.028,-.02,-.02]
m=np.stack([x,np.full(n,-.631),np.full(n,.407),np.full(n,-.1545),g[:,4],g[:,5]],1); m[:22,4]=gaussian_filter1d(g[:22,4],.8,mode='nearest'); m[:22,5]=gaussian_filter1d(g[:22,5],1.,mode='nearest'); m[24:,4]=[.52,1.12]; m[23,4:]=[.177,-.034]; m[24,5]=.01; m[25,5]=.12
V['telG']['v']=[[round(float(a),4) for a in r] for r in m]
o=np.array([v[:6] for v in json.load(open('/tmp/mouv-avantG.json'))['telG2']['v']]) if __import__('os').path.exists('/tmp/mouv-avantG.json') else np.array([v[:6] for v in V['telG2']['v']])
q=np.array(R['telG2'])[:,:6]; s=o.copy(); s[4:]=gaussian_filter1d(q[4:],1.1,axis=0,mode='nearest'); s[4:,4]=gaussian_filter1d(q[4:,4],.6,mode='nearest'); s[:4,5]+=.02
V['telG2']['v']=[[round(float(a),4) for a in r] for r in s]
if not __import__('os').path.exists('/tmp/mouv-avantG.json'): json.dump(json.load(open(F)),open('/tmp/mouv-avantG.json','w'))
json.dump(V,open(F,'w'),separators=(',',':')); print(np.round(m[::4],3)); print(np.round(s[::3],3))
