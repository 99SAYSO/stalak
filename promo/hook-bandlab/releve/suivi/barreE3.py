# barreE3.py : couleur de la barre rouge (face et dessous) le long de sa largeur, image par image
import sys; sys.path.insert(0,'/tmp'); from lamesE import *
import json
def bas(f):
    if f<=296: return 4.825
    if f<300: return [4.825,4.73,4.545,4.30][f-296]
    if f<312: return 6.2247-.0214*(f-291.461)**2-.6735
    return float(np.interp(f,[312,313.05,314,315,316,317,318,319,320,321,322,323,326,332,344],[-2.812,-3.74,-3.7525,-3.6765,-3.6645,-3.7,-3.757,-3.8135,-3.8675,-3.8675,-3.8515,-3.8455,-3.8655,-3.8725,-3.8695]))-.6735
X=np.linspace(-2.9,2.9,15); out={}
for f in list(range(283,313))+[316,320,326,335,344]:
    im=cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32); b=bas(f); L=[]
    for dy in (.08,.3,.5):
        y=b+dy
        if y>4.95: L.append(None); continue
        p=pr(f,np.stack([X,np.full(X.size,y),np.zeros(X.size)],1)).astype(np.float32); L.append(cv2.remap(cv2.GaussianBlur(im,(0,0),1),p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0][:,::-1].round().astype(int).tolist())
    out[f]=L
    if f in (283,287,291,295,297,299,301,303,305,307,309,311,316,320,335): print(f,'%.2f'%b); [print('   +%.2f'%d,' '.join('%d,%d,%d'%tuple(c) for c in l)) for d,l in zip((.08,.3,.5),L) if l]
json.dump(out,open('/tmp/barreE3.json','w'))
