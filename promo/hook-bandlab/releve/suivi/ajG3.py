import sys; sys.path.insert(0,'/tmp'); from ajG2 import *
R=[]
for f in (437,440,444,447,450,452):
    m,r,n=ajuste(g(f),depuis('telG',f),(4.89,9.72,.33),masque=note); k=4; im=cv2.resize(orig(f),None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); trace(im,m,(4.89,9.72,.33),(0,255,0),k); c=px(m,[[4.89/2,-9.72/2]])[0]; x,y=int(c[0]*k),int(c[1]*k); x=min(x,720*k-250); R.append(im[y-330:y+130,x-390:x+250])
cv2.imwrite('/tmp/v/der/aj.jpg',np.vstack([np.hstack(R[:3]),np.hstack(R[3:])]),[1,92])
