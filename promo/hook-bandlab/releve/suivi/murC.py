import cv2,numpy as np,sys
F=sys.argv[1].split(',')
for f in F:
    i=cv2.imread(f); i=i if i.shape[1]==720 else cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA); i=cv2.GaussianBlur(i.astype(np.float32),(0,0),2); print(f)
    for y in list(range(20,800,80))+list(range(800,1280,40)): print('%4d'%y,' '.join('%3d/%+d'%(i[y,x,2],i[y,x,0]-i[y,x,2]) for x in (12,60,120,180,360,540,600,660,708)))
