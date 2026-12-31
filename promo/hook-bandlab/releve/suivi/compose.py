# compose.py debut fin : pose les titres (PNG transparents) sur les images 3D
import cv2,numpy as np,sys,os
from concurrent.futures import ThreadPoolExecutor
a,b=int(sys.argv[1]),int(sys.argv[2]); os.makedirs('/tmp/fin4',exist_ok=True)
def f(i):
    im=cv2.imread('/tmp/im5/%04d.jpg'%i); t=cv2.imread('/tmp/calq5/%04d.png'%i,cv2.IMREAD_UNCHANGED)
    if im is None or t is None: return i
    if t.ndim==3 and t.shape[2]==4 and t[...,3].any():
        al=t[...,3:].astype(np.float32)/255; im=np.clip(im*(1-al)+t[...,:3].astype(np.float32)*al+.5,0,255).astype(np.uint8)
    cv2.imwrite('/tmp/fin4/%04d.jpg'%i,im,[cv2.IMWRITE_JPEG_QUALITY,97])
with ThreadPoolExecutor(3) as p: r=[x for x in p.map(f,range(a,b+1)) if x is not None]
print('manquantes',r)
