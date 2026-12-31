import cv2,numpy as np,sys
sys.path.insert(0,'/tmp'); from redresse import pose,vue
for n,p,c,F in (('icB',.4165,4.9,range(82,163,8)),('icD',.2586,3,range(236,283,6)),('icE',.2112,2.45,range(284,345,6))):
    for f in F:
        K=400/c; h=.5*c; q=vue(cv2.imread('/tmp/rh/%04d.png'%f),pose(n,f),p,p,-h,-h,h,h,K); r=[]
        for y in (-.40,-.15,.15,.40):
            for x in (-.40,0,.40):
                z=q[int(200+y*400)-8:int(200+y*400)+9,int(200+x*400)-8:int(200+x*400)+9].reshape(-1,3)[:,::-1].astype(int); m=(z[:,0]>175)&(z[:,1]<70)&(z[:,2]<62); r.append('%02x%02x%02x'%tuple(int(v) for v in np.median(z[m],0)) if m.sum()>60 else '  --  ')
        print(n,f,'  '.join(' '.join(r[k:k+3]) for k in range(0,12,3)))
