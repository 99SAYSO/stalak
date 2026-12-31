import cv2,numpy as np,sys
a,b,st,y0,y1=[int(v) for v in sys.argv[1:6]]; ex=[int(v) for v in sys.argv[6].split(',')] if len(sys.argv)>6 else None
for n in range(a,b,st):
    o=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); s=o[:,:,1]*1.5+o[:,:,2]+(o[:,:,0]*.6 if n<476 and n>=453 or 400<=n<426 else 0); r=[]
    for x in range(0,720,16):
        if ex and ex[0]<x+8<ex[1]: continue
        g=np.median(s[y0:y1,x:x+16],1); d=g[3:]-g[:-3]; i=int(np.argmin(d))
        if d[i]>-12 or i<2 or i>len(d)-4: continue
        k=np.arange(i-2,i+3); w=np.minimum(0,d[i-2:i+3]); r.append('%d:%.1f'%(x+8,y0+2+float((k*w).sum()/w.sum())))
    print(n,' '.join(r))
