import numpy as np,cv2,sys,json
HOR=json.load(open('/tmp/horizons.json')); L=[]
for s in sys.argv[2].split(','):
    z=np.load('/tmp/fd/%s.npz'%s); F=z['F']; r=[]
    for i in sorted(set(np.linspace(0,len(F)-1,int(sys.argv[3])).astype(int))):
        n=int(F[i]); g=lambda q:cv2.resize(np.clip(q,0,255).astype(np.float32),(720,1280),interpolation=cv2.INTER_CUBIC); m,q=g(z['mur'][i]),g(z['sol'][i]); a,b=(1300,1300) if s=='D' else HOR[str(n)]; Y=np.arange(1280)[:,None]; hy=(a+(b-a)*np.arange(720)/720)[None]; f=np.where((Y<hy)[...,None],m,q); o=cv2.imread('/tmp/rh/%04d.png'%n); r.append(np.vstack([cv2.resize(v.astype(np.uint8),(234,416),interpolation=cv2.INTER_AREA) for v in (o,f)]))
    L.append(np.hstack(r))
w=max(q.shape[1] for q in L); cv2.imwrite(sys.argv[1],np.vstack([np.pad(q,((0,0),(0,w-q.shape[1]),(0,0))) for q in L]),[1,92])
