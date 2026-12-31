import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
K=200
for n,f in (('calD',264),('calD',246),('calD',280),('calI',528),('calI',516)):
    q=vue(cv2.imread('/tmp/rh/%04d.png'%f),pose(n,f),.35,-.68,-4.3,-4.5,4.3,5.4,K)
    for v in (3.0,1.0,-1.5,-3.2):
        y=int((5.4-v)*K); L=np.median(q[y-12:y+13],0)[:,::-1]
        for a,b in ((-3.95,-3.55),(3.55,3.95)):
            if a<0 or v>-1: print(n,f,'v',v,'%5.2f'%a,' '.join('%02x%02x%02x'%tuple(int(c) for c in L[int((u+4.3)*K)]) for u in np.arange(a,b+.001,.025)))
