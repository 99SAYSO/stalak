# quelles étiquettes passent derrière le téléphone, image par image
import cv2,numpy as np,json,sys
sys.path.insert(0,'/tmp'); sys.argv=['x','B']; import suivE as S
from redresse import pose,ecran
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['B']
for n,o in enumerate(V):
    r=[]
    for k,p in enumerate(o['v']):
        f=o['a']+k
        if f>162: break
        m=pose('telB',f); w,h=9.9*.511/2+.1,9.9/2+.13; Q=ecran(m,.253,[[-w,h,.253],[w,h,.253],[w,-h,.253],[-w,-h,.253]]).astype(np.float32)
        x,y,L,q=p; c,s=np.cos(np.radians(q)),np.sin(np.radians(q)); A,B=S.a*L,S.b*L*S.R; X,Y=x+A*c+B*s,y-A*s+B*c; G=S.gabarit(o['i'],L); d=np.linalg.norm(S.lire(S.im(f),X,Y)-G[0],axis=1); K=np.exp(-(d/60)**2)
        de=np.array([cv2.pointPolygonTest(Q,(float(a),float(b)),False)>0 for a,b in zip(X,Y)])
        if de.mean()>.06 and de.mean()<.98: r.append('%d: dedans %.0f%% %.2f dehors %.2f'%(f,100*de.mean(),K[de].mean(),K[~de].mean()))
    print('r',n,'|',' | '.join(r[:9]))
