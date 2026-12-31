# barreE2.py : départ de la chute du rideau : profils fins à droite du téléphone
import sys; sys.path.insert(0,'/tmp'); from lamesE import *
for f in range(290,304):
    im=cv2.imread('/tmp/rh/%04d.png'%f); 
    for x in (2.35,):
        Y,o=profil(im,f,x,0.,2.6,5.3,40,.15); o=np.clip(o,0,255); print(f,'x',x,' '.join('%.2f:%d,%d,%d'%(Y[i],*o[i][::-1]) for i in range(2,len(Y),3) if Y[i]>3.0))
