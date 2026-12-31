import cv2,numpy as np,sys
# haut, bas, gauche, droite du logo final, image par image : chez eux et chez nous
def charge(f,n):
    im=cv2.imread(f%n); return (im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA)).astype(np.float32)
CX={587:365,588:367,589:353,590:352,591:352,592:355,593:362,594:362,595:361,596:361}
def bords(im,n,haut=(490,640),bas=(820,960)):
    cx=CX[n]; b=im[:, cx-28:cx+29].mean(1); b=cv2.GaussianBlur(b.reshape(-1,1,3),(1,9),0).reshape(-1,3); g=np.linalg.norm(np.gradient(b,axis=0),axis=1)
    h=haut[0]+int(np.argmax(g[haut[0]:haut[1]])); l=bas[0]+int(np.argmax(g[bas[0]:bas[1]])); return h,l
dossier=sys.argv[1] if len(sys.argv)>1 else '/tmp/fin3'
for n in range(587,597):
    a=bords(charge('/tmp/rh/%04d.png',n),n); b=bords(charge(dossier+'/%04d.jpg',n),n)
    print(n,'eux',a,a[1]-a[0],'nous',b,b[1]-b[0],'rapport',round((a[1]-a[0])/max(1,b[1]-b[0]),3))
