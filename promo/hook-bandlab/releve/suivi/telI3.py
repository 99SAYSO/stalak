import sys
src=open('/tmp/telI2.py').read().split("S={'x'")[0].replace("cote,QUOI=sys.argv[1],sys.argv[2]","cote,QUOI='d','x'"); exec(src)
import json
cal={i+496:v for i,v in enumerate(json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))['calI']['v'])}
prev=np.array([5.04,-1.2]); out={}
for n in (501,500,499,498,497,496):
    z=cal[n][2]-3.40; best=None
    for dx in (-.35,0,.35):
        for dy in (-.15,.1):
            v0=prev+[dx,dy]
            for s in (6,2.5):
                def e(x):
                    v,ok=lire1(n,np.r_[x[0],x[1],z,rot0],s); a,b=np.polyfit(T[s][ok],v[ok],1) if ok.sum()>40 else (1,0); a=min(max(a,.6),1.5); r=np.where(ok,(v-a*T[s]-b)/12,0); return np.sqrt(np.log1p(r*r/2)*2)*np.sign(r)
                v0=least_squares(e,v0,diff_step=2e-3).x
            c=np.r_[v0,z,rot0]; v,ok=lire1(n,c,2.5); a,b=np.polyfit(T[2.5][ok],v[ok],1); r=float(np.mean(np.abs(v-a*T[2.5]-b)[ok]))
            if best is None or r<best[0]: best=(r,v0,int(ok.sum()))
    prev=best[1]; out[n]=[*map(float,prev),z,*rot0]; print(n,np.round([*prev,z],3).tolist(),'ecart',round(best[0],1),'vus',best[2],np.round(np.array(pts(np.r_[prev,z,rot0],phD.C)).T).astype(int).tolist(),flush=True)
json.dump(out,open('telI_d_y2.json','w'))
