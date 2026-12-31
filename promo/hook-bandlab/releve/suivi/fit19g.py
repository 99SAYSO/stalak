import sys,json,cv2,numpy as np
sys.argv=['x','19','60,1020,290,1279','640','170,1200,0,0,0,.97','n','Z']
src=open('/tmp/fit19b.py').read().split("x,y,rx,ry,rz,e=init")[0]; exec(src)
from scipy.spatial.transform import Rotation as Ro
c=cible(640); ys,xs=np.nonzero(c); mx,my=xs.mean()/2+box[0],ys.mean()/2+box[1]; print('centre vu',mx,my)
RS=Ro.random(6000,random_state=1).as_matrix(); L=[]
for R in RS:
    im=peint(19,mx,my,R,.97,box); y0,x0=np.nonzero(im)
    if len(x0)<200: continue
    dx,dy=mx-(x0.mean()/2+box[0]),my-(y0.mean()/2+box[1]); L.append((cout(c,np.r_[mx+dx,my+dy,0,0,0,.97],R,.97),mx+dx,my+dy,R))
L.sort(key=lambda t:t[0]); print([round(t[0],3) for t in L[:12]]); out=[]
for s,x,y,R in L[:14]:
    r=ajuste(c,np.array([x,y,0,0,0,.97]),R,.97,[5,5,.15,.15,.15,.05]); R2=Rv(r.x[2:5])@R; out.append((r.fun,r.x[0],r.x[1],R2))
out.sort(key=lambda t:t[0]); T=[]
for s,x,y,R in out[:8]: print('%.3f'%s,round(x,1),round(y,1),np.round(eul(R),3)); T.append(np.vstack([np.array([[30,0,0],[0,160,255],[0,0,120],[0,0,210],[255,255,255]]+[[60,60,60]]*5,np.uint8)[c],np.array([[30,0,0],[0,160,255],[0,0,120],[0,0,210]],np.uint8)[peint(19,x,y,R,.97,box)]]))
cv2.imwrite('/tmp/v/g19.jpg',np.hstack(T)[::2,::2]); json.dump([[s,x,y]+list(map(float,eul(R))) for s,x,y,R in out[:8]],open('/tmp/g19.json','w'))
