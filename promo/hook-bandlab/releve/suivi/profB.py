import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
for n,L in (('calD',(235,237,239,241,243,246,249,252,255,258,261,264,268,274,281)),('calI',(497,500,505,510,516,524,536))):
    for f in L:
        q=vue(cv2.imread('/tmp/rh/%04d.png'%f),pose(n,f),.35,.12,-4.3,-4.5,4.3,5.4,110); r=[]
        for y in (62,95,128): r.append(' '.join('%02x%02x%02x'%tuple(int(v) for v in np.median(q[y-3:y+4,x-6:x+7].reshape(-1,3),0)[::-1]) for x in (60,130,200,270,340,410,480,550,620,690,760,830,885)))
        print(n,f,'\n   '.join(['']+r))
