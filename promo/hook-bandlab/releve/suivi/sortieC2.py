import cv2,numpy as np,os
def demi(p):
    # première traversée à mi-hauteur entre le fond clair et le téléphone sombre, en partant du début du profil
    hi=np.median(p[:12]); lo=np.percentile(p[:90],3); s=(hi+lo)/2; w=np.where(p<s)[0]; 
    if not len(w): return None
    i=w[0]; return i-(s-p[i])/(p[i-1]-p[i]+1e-6) if i else 0.
def mes(f,n,L):
    im=cv2.imread(f%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32); o={}
    for y in(430,640,820,940,1045):
        a=max(0,L-90); p=g[y-5:y+5,a:a+220].mean(0); v=demi(p); o[f'g{y}']=None if v is None or v<1 else round(a+float(v),1)
    for dx in(60,120):
        x=min(700,L+dx); p=g[330:470,x-5:x+5].mean(1); v=demi(p); o[f'h{dx}']=None if v is None else round(330+float(v),1)
        p=g[1040:1240,x-5:x+5].mean(1)[::-1]; v=demi(p); o[f'b{dx}']=None if v is None else round(1240-float(v),1)
    return o
LO={206:190,209:189,210:182,211:162,212:123,213:52,214:0,215:0}; LN={206:188,209:188,210:188,211:180,212:124,213:36,214:0,215:0}
for n in LO:
    p='/tmp/n/%04d.jpg' if os.path.exists(f'/tmp/n/{n:04d}.jpg') else '/tmp/im4/%04d.jpg'
    print(n,'orig ',mes('/tmp/rh/%04d.png',n,LO[n])); print(n,'nôtre',mes(p,n,LN[n]) if os.path.exists(p%n) else None)
