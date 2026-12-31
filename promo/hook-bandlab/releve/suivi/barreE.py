# barreE.py : la barre rouge du rideau avant la chute, profils verticaux dans le repère du portique (lui, puis nous)
import sys; sys.path.insert(0,'/tmp'); from lamesE import *
np.set_printoptions(precision=2,suppress=True,linewidth=230)
for f in (285,289,293,295):
    for nom,p in (('lui','/tmp/rh/%04d.png'%f),('nous','/tmp/n7/%04d.jpg'%f)):
        im=cv2.imread(p); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA)
        for x in (-2.2,-1.6,1.2,1.9,2.4):
            Y,o=profil(im,f,x,0.,4.2,5.5,26,.1); print(f,nom,'x',x,' '.join('%.2f:%d,%d,%d'%(Y[i],*o[i][::-1]) for i in range(0,len(Y),2)))
