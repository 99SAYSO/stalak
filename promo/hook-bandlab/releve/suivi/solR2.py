import sys; sys.path.insert(0,'/tmp'); from miroir import *
from contour import contour
R0={'telG':.45,'telG2':.35,'telH':.57,'telH0':.53,'telH1':.53}
def tr(n,f,Y,b): W,H=dimT[n]; c=contour(W,H,R0.get(n,.5)); P=np.c_[c,np.zeros(len(c))]; p,w=pj(pose(n,f),P); hb=np.array([[-.70,-H/2+.15,0],[.70,-H/2+.15,0]]); _,h=pj(pose(n,f),hb); return reflet(w,Y,b),reflet(h,Y,b)
k=1.8; y0=1060; L=[]
for a in sys.argv[2:]:
    ns,f,*q=a.split(','); f=int(f); g=np.clip((orig(f)[y0:]/255.)**.55*255*1.2,0,255).astype(np.uint8); g=cv2.resize(g,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); cv2.putText(g,a,(5,20),0,.55,(255,255,255),2)
    for n in ns.split('+'):
        for j in range(0,len(q),2):
            for c in tr(n,f,float(q[j]),float(q[j+1])): cv2.polylines(g,[np.int32((c-[0,y0])*k*8).reshape(-1,1,2)],False,[(0,255,255),(0,255,0),(255,255,0)][j//2],1,cv2.LINE_AA,3)
    L.append(g)
if len(L)%2: L.append(np.zeros_like(L[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,92])
