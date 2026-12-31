import cv2,numpy as np,sys
# profil horizontal (ou vertical) en couleurs : coupeH.py n y x0 x1 [h de moyenne] [v]
def prof(p,n,y,x0,x1,e=3,v=0):
    i=cv2.imread(p%n); 
    if i.shape[1]!=720: i=cv2.resize(cv2.GaussianBlur(i,(0,0),.6),(720,1280),interpolation=cv2.INTER_AREA)
    q=i[y-e:y+e+1,x0:x1] if not v else i[x0:x1,y-e:y+e+1].transpose(1,0,2)
    return ' '.join('%02x%02x%02x'%tuple(int(k) for k in np.median(q[:,j],0)[::-1]) for j in range(q.shape[1]))
for a in sys.argv[1:]:
    n,y,x0,x1,*r=[int(k) for k in a.split(',')]; v=r[0] if r else 0
    for t,p in (('lui ','/tmp/rh/%04d.png'),('nous','/tmp/n1/%04d.jpg')): print(n,'y' if not v else 'x',y,'de',x0,t,prof(p,n,y,x0,x1,3,v))
