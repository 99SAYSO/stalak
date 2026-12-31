import cv2,numpy as np
# bords gauche et droit du téléphone du plan C (rangées au-dessus des cartes), à mi-hauteur du dégradé
def bords(f,n,ys=(418,436)):
    im=cv2.imread(f%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)[ys[0]:ys[1]].mean(0); hi=np.percentile(g,92); lo=np.percentile(g,4); m=g<(hi+lo)/2; x=np.where(m)[0]
    if not len(x): return None
    d=lambda t:(lambda w:(w.min(),w.max()))(np.where(g<hi-(hi-lo)*t)[0]); return x.min(),x.max(),d(.2),d(.8),round(float(lo))
for n in range(206,217):
    import os
    p='/tmp/n/%04d.jpg' if os.path.exists(f'/tmp/n/{n:04d}.jpg') else '/tmp/im4/%04d.jpg'
    print(n,'original',bords('/tmp/rh/%04d.png',n),'nôtre',bords(p,n) if os.path.exists(p%n) else None)
