# solA.py : le sol des plans A et J (ombre du logo et reflets), recalé image par image sur une image de référence (transformation affine), masques : logo, lettres, tuile, main
import cv2,numpy as np,json,sys
Y0=930
def img(f): return cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32)[Y0:]
def masque(i):
    b,g,r=cv2.split(i); L=.114*b+.587*g+.299*r; m=np.ones(L.shape,np.uint8)
    rouge=((r-g)>12).astype(np.uint8); rouge=cv2.morphologyEx(rouge,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); m[cv2.dilate(rouge,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))>0]=0
    somb=(L<148).astype(np.uint8); m[cv2.dilate(somb,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))>0]=0
    fond=cv2.medianBlur(np.clip(L,0,255).astype(np.uint8),41).astype(np.float32); let=((fond-L)>9).astype(np.uint8); let[:, :]*=1; let=cv2.morphologyEx(let,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); m[cv2.dilate(let,np.ones((7,7),np.uint8))>0]=0
    m[:2]=0; return m
if __name__=='__main__':
    R=[]
    for f in (0,6,20,40,60,76,538,549,572):
        i=img(f); m=masque(i); j=i.copy(); j[m==0]=j[m==0]*.35+np.array([200,60,200])*.65; R.append(j.astype(np.uint8))
    cv2.imwrite('/tmp/masA.jpg',np.vstack([np.hstack([cv2.resize(x,(640,int(x.shape[0]*640/720))) for x in R[k:k+3]]) for k in (0,3,6)]))
