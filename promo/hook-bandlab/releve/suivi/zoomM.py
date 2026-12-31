import cv2,numpy as np,json,sys
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']; T=[]
def paire(n):
    o=cv2.imread('/tmp/rh/%04d.png'%n); m=cv2.imread('/tmp/mur/%04d.png'%n); F,dx,dy,ds=V[0 if n<200 else 1]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; x,y=np.meshgrid(np.arange(720.),np.arange(1280.)); X=(x-240-a)/e+240; Y=(y-386-b)/e+386; return o,cv2.remap(m,((X+72)*1.25+.125).astype(np.float32),((Y+128)*1.25+.125).astype(np.float32),cv2.INTER_LINEAR)
g=lambda i:((i.astype(np.float32)-140)*2.2).clip(0,255).astype(np.uint8)
for q in sys.argv[1].split(';'):
    n,x0,y0,w,h=[int(v) for v in q.split(',')]; o,m=paire(n); t=np.hstack([g(o[y0:y0+h,x0:x0+w]),np.zeros((h,4,3),np.uint8),g(m[y0:y0+h,x0:x0+w])]); T.append(cv2.resize(t,(980,int(980*h/(2*w+4))),interpolation=cv2.INTER_CUBIC))
r=[]; 
for i in range(0,len(T),2):
    p=T[i:i+2]; H=max(t.shape[0] for t in p); p=[np.vstack([t,np.zeros((H-t.shape[0],980,3),np.uint8)]) for t in p]; p+=[np.zeros((H,980,3),np.uint8)]*(2-len(p)); r.append(np.hstack(p))
cv2.imwrite(sys.argv[2],np.vstack(r),[1,93])
