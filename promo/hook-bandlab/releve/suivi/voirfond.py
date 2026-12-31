import numpy as np,cv2,sys,json
z=np.load('/tmp/fond-%s.npz'%sys.argv[1]); F=z['F']; HOR=json.load(open('/tmp/horizons.json')); r=[]
for i in np.linspace(0,len(F)-1,5).astype(int):
    n=int(F[i]); g=lambda q:cv2.resize(np.clip(q,0,255).astype(np.float32),(720,1280),interpolation=cv2.INTER_CUBIC); m,s=g(z['mur'][i]),g(z['sol'][i]); a,b=HOR[str(n)]; Y=np.arange(1280)[:,None]; hy=(a+(b-a)*np.arange(720)/720)[None]; f=np.where((Y<hy)[...,None],m,s); o=cv2.imread('/tmp/rh/%04d.png'%n); v=cv2.resize(cv2.imread('/tmp/mq/vide/%04d.jpg'%n),(720,1280)); r.append(np.vstack([cv2.resize(q.astype(np.uint8),(390,693),interpolation=cv2.INTER_AREA) for q in (o,f,v)][:3]))
cv2.imwrite('/tmp/v/der/fond.jpg',np.hstack(r)[:,:],[1,92])
