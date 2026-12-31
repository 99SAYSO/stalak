import sys; sys.path.insert(0,'/tmp')
from planE4 import *
s=np.load('rigE.npy'); ys=np.arange(4.9,-5.2,-.01); xs=np.linspace(-2.9,-2.3,9)
def prof(n,dy=0,s_=1.0):
    v=0
    for x in xs:
        p=ecran(n,s,np.c_[np.full(len(ys),x),ys+dy,0*ys]); v=v+map_coordinates(img(n,s_),[p[:,1],p[:,0]],order=1,mode='nearest')
    return v/len(xs)
def hp(v): return v-cv2.GaussianBlur(v.reshape(-1,1).astype(np.float32),(1,0+101),0)[:,0] if False else v-np.convolve(np.pad(v,34,mode='edge'),np.ones(69)/69,'valid')
ref=hp(prof(318)); zone=(ys<4.0)&(ys>1.2)
print('decalage du rideau (local) par rapport a 318')
D_={}
for n in range(313,345):
    best=max(((np.corrcoef(ref[zone],hp(prof(n,dy))[zone])[0,1],dy) for dy in np.arange(-.34,.341,.01)),key=lambda a:a[0]); D_[n]=best; 
print({n:(round(float(b),2),round(float(a),2)) for n,(a,b) in D_.items()})
# chute : bas de la barre rouge
mesb={299:572,301:616,304:702,307:820,309:907,310:962,311:1016,312:1076,313:1134,314:1164,315:1158,316:1158,318:1152,326:1155}
L=[]
for n,y in mesb.items():
    yy=np.arange(6,-6,-.005); p=ecran(n,s,np.c_[0*yy-.2,yy,0*yy]); L.append((n,round(float(np.interp(y,p[:,1],yy)),3)))
print(L)
a=np.array([l for l in L if l[0]<=313]); c=np.polyfit(a[:,0],a[:,1],2); print('quadratique',c,'sommet',-c[1]/2/c[0],np.polyval(c,-c[1]/2/c[0]),'residus',np.round(np.polyval(c,a[:,0])-a[:,1],2)); print('arrive a -4.45 a', np.roots([c[0],c[1],c[2]+4.45]))
