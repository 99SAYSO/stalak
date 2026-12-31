# plan H, téléphones de côté : pose à l'image 476 par leurs bords visibles, puis suivi de leur écran
import sys; sys.path.insert(0,'/tmp'); from ajH2 import *
from ajT import g
import json
def occ(f,S,m2): # caché par le téléphone du milieu, par une lettre jaune, ou hors de l'image
    x,y=S[:,0],S[:,1]; t=np.linspace(0,1,2); c=px(m2,[[-2.66,5.3],[2.66,5.3],[2.66,-5.3],[-2.66,-5.3]]).astype(np.float32); d=np.array([cv2.pointPolygonTest(c.reshape(-1,1,2),(float(a),float(b)),True) for a,b in S]); im=orig(f).astype(int); j=((im[...,2]>150)&(im[...,1]>140)&(im[...,0]<110)).astype(np.uint8); j=cv2.dilate(j,np.ones((9,9),np.uint8)); xi=np.clip(x.round().astype(int),0,719); yi=np.clip(y.round().astype(int),0,1279)
    return (d>-3)|(x<2)|(x>717)|(j[yi,xi]>0)
H2={int(k):np.array(v[:6]) for k,v in json.load(open('/tmp/ajH2.json')).items()}
if __name__=='__main__':
    for n in ('telH0','telH1'):
        m0=depuis(n,476)
        for W,H in ((4.776,9.892),(4.866,9.892)):
            m,r,k=ajuste(g(476),m0,(W-.03,H-.03,.53),mode='trait',ports=(9,6,4,3,2.5),seuil=10,masque=lambda S:occ(476,S,H2[476])); print(n,W,H,'ratio',round(W/H,4),np.round(m,3).tolist(),'écart',round(float(r),3),k,'| avant',np.round(m0,3).tolist())
