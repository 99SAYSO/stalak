# balancement des icônes du mur (plans A et J) : rotation et déplacement du bas de chaque icône, une fois le mouvement du mur retiré
import cv2,numpy as np,json,sys
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']; S=2
Z={'i1':(6,340,240,436),'i2':(262,340,500,436),'i3':(522,340,745,400)}
def plat(n,j,z):
    F,dx,dy,ds=V[j]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; x0,y0,x1,y1=z; X,Y=np.meshgrid(np.arange(x0,x1,1/S),np.arange(y0,y1,1/S)); i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32).mean(2); return cv2.remap(i,(240+a+e*(X-240)).astype(np.float32),(386+b+e*(Y-386)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
for nom,z in Z.items():
    for j,ref,L in ((0,78,range(0,82,3)),(1,542,range(538,586,3))):
        R=cv2.GaussianBlur(plat(ref,j,z),(0,0),2); o=[]
        for n in L:
            P=cv2.GaussianBlur(plat(n,j,z),(0,0),2); m=((P>90)&(R>90)).astype(np.uint8)*255; m=cv2.erode(m,np.ones((9,9)))
            try:
                cc,M=cv2.findTransformECC(R,P,np.eye(2,3,dtype=np.float32),cv2.MOTION_EUCLIDEAN,(3,200,1e-7),m,3); an=float(np.degrees(np.arctan2(M[1,0],M[0,0]))); c=np.array([(z[2]-z[0])*S/2,(z[3]-z[1])*S/2,1]); d=(M@c-c[:2])/S; o.append((n,round(an,2),round(float(d[0]),1),round(float(d[1]),1),round(float(cc),3)))
            except cv2.error: o.append((n,'?'))
        print(nom,'plan','AJ'[j],*[f'{q[0]}:{q[1]}°,{q[2]},{q[3]}({q[4]})' if len(q)>2 else f'{q[0]}:?' for q in o])
