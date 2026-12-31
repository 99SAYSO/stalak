# bande.py sortie x0,y0,x1,y1 k par_ligne images... : morceaux de l'original agrandis
import cv2,numpy as np,sys
o=sys.argv[1]; x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; k=float(sys.argv[3]); n=int(sys.argv[4]); R=[]; L=sys.argv[5:]
for p in L:
    d='/tmp/rh/%04d.png'
    if ':' in p: d,p=p.split(':'); d=d+'/%04d.jpg'
    i=cv2.imread(d%int(p)); e=i.shape[1]/720; i=i[int(y0*e):int(y1*e),int(x0*e):int(x1*e)]; i=cv2.resize(i,(int((x1-x0)*k),int((y1-y0)*k)),interpolation=cv2.INTER_CUBIC if k>e else cv2.INTER_AREA); cv2.putText(i,p,(5,24),0,.8,(0,255,255),2); R.append(i)
while len(R)%n: R.append(np.zeros_like(R[0]))
cv2.imwrite(o,np.vstack([np.hstack(R[i:i+n]) for i in range(0,len(R),n)]),[1,91])
