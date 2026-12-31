import sys; sys.path.insert(0,'/tmp'); from ajHc import *
R=json.load(open('/tmp/ajHd.json')); W,H,Ra=4.866,9.892,.533
from contour import contour
L=[]
for f in (476,484,490):
    i=orig(f); i=cv2.resize(i[360:1240],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
    for n in ('telH0','telH1'):
        q=px(np.array(R[n][str(f)][:6]),contour(W,H,Ra)); q=((q-[0,360])*2*8).round().astype(np.int32); cv2.polylines(i,[q.reshape(-1,1,2)],False,(0,255,0),1,cv2.LINE_AA,3)
    q=px(H2[f],contour(5.18,10.49,.57)); q=((q-[0,360])*2*8).round().astype(np.int32); cv2.polylines(i,[q.reshape(-1,1,2)],False,(0,255,255),1,cv2.LINE_AA,3); L.append(i)
cv2.imwrite('/tmp/v/traceH.jpg',np.hstack(L)[:, :],[1,88]); print(np.hstack(L).shape); cv2.imwrite('/tmp/v/traceH0.jpg',np.hstack([L[0][:1400,:560],L[0][:1400,900:]]),[1,92])
