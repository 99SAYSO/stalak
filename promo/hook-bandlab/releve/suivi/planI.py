# plans I et K : le sol passe-t-il par le reflet du calendrier (bas) et par celui des téléphones ?
import sys; sys.path.insert(0,'/tmp'); from cadres import *
import json
M=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); print({k:(v['f'][0] if isinstance(v,dict) and 'f' in v else type(v).__name__, len(v)) for k,v in M.items()} if isinstance(M,dict) else type(M))
for n,fs in (('calI',(510,525,535)),('telIg',(510,525,535)),('telId',(510,525,535)),('icI',(510,525,535)),('telK0',(610,630,646)),('telK1',(610,630,646)),('icK',(610,630,646))):
    for f in fs:
        try: print(n,f,[round(float(v),3) for v in pose(n,f)])
        except Exception as e: print(n,f,repr(e)[:80])
