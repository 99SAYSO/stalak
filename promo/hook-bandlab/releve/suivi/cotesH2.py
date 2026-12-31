import sys,json,numpy as np
sys.path.insert(0,'/tmp'); from cotesH import *
M=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); T=M['telH']; F,D=1858.7,27.88
def centre(n):
    if isinstance(T,dict): t0=T.get('t0',T.get('de',0)); 
    return None
print(type(T), list(T.keys())[:8] if isinstance(T,dict) else np.array(T).shape, (np.round(np.array(T[:2]),3).tolist() if isinstance(T,list) else {k:(v if not isinstance(v,list) else np.round(np.array(v[:2]),3).tolist()) for k,v in T.items()}))
