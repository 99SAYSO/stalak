import cv2,numpy as np,json
from ic import quad
for a,b,n0 in ((0,53,20),(70,80,75),(540,584,560)):
    E=[]
    for n in range(a,b+1,3):
        try:
            q=quad(cv2.imread(f'rh/{n:04d}.png')); im=cv2.resize(cv2.imread(f'im3/{n:04d}.jpg'),(720,1280)); p=quad(im); E.append(np.linalg.norm(q-p,axis=1).mean())
        except Exception as e: pass
    print(a,b,'écart moyen des coins (px sur 720)',round(np.mean(E),1),'max',round(np.max(E),1))
