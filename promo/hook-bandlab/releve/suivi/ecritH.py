import json,numpy as np
from scipy.ndimage import gaussian_filter1d
F='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'; V=json.load(open(F)); R={int(r[0]):r[1:7] for r in json.load(open('/tmp/ajH.json'))}
o=np.array([v[:6] for v in json.load(open('/tmp/mouv-avantG.json'))['telH']['v']]); a=453; f=np.arange(len(o))+a; bon=(f<=471)|(f>=479); d=np.array([np.array(R[k])-o[k-a] for k in f]); s=np.stack([np.interp(f,f[bon],d[bon,j]) for j in range(6)],1); m=o+s
m[:19]=gaussian_filter1d(m[:19],1,axis=0,mode='nearest'); m[28:]=gaussian_filter1d(m[28:],1.2,axis=0,mode='nearest'); V['telH']['v']=[[round(float(x),4) for x in r] for r in m]; json.dump(V,open(F,'w'),separators=(',',':')); print(np.round(s[::4],3))
