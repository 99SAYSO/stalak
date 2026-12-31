# dérive du téléphone et de l'icône, images 127 à 162 : corrélation de petits repères fixes
import cv2,numpy as np
g=lambda n: cv2.cvtColor(cv2.imread(f'rh/{n:04d}.png'),cv2.COLOR_BGR2GRAY)
ref=g(127); T=dict(h941=(336,440,372,470),bat=(545,428,592,456),titre=(338,488,555,546),icD=(255,410,318,470),icG=(120,430,190,500),icB=(230,640,306,690))
def cherche(n,b,im,R=75):
    x0,y0,x1,y1=b; t=ref[y0:y1,x0:x1]; X0=max(0,x0-R);Y0=max(0,y0-45); z=im[Y0:y1+45,X0:min(720,x1+30)]; r=cv2.matchTemplate(z,t,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r); return p[0]+X0-x0,p[1]+Y0-y0,round(v,2)
for n in range(119,163,2):
    im=g(n); print(n,' '.join(f"{k}:{cherche(n,b,im)}" for k,b in T.items()))
