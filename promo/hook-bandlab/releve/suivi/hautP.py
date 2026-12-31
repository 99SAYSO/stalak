import sys; sys.path.insert(0,'/tmp'); from lamesE import *
for f in (285,287,293,300,316,330):
    for nom,p in (('lui ','/tmp/rh/%04d.png'%f),('nous','/tmp/n7/%04d.jpg'%f)):
        im=cv2.imread(p); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA)
        for x in (-2.6,2.,2.9):
            Y,o=profil(im,f,x,.9,6.36,6.72,66.7,.25); print(f,nom,'x%5.1f'%x,' '.join('%.2f:%d,%d,%d'%(Y[i],*np.clip(o[i],0,255)[::-1]) for i in range(0,len(Y),2)))
