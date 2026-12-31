import cv2,numpy as np
# mouvement d'une image à l'autre, original et nôtre (hors titres) : cherche une saute chez nous qui n'existe pas chez eux
def lit(f,n): im=cv2.imread(f%n); return cv2.cvtColor(cv2.resize(im,(180,320),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)[84:250]
a=[lit('/tmp/rh/%04d.png',n) for n in range(649)]; b=[lit('/tmp/fin3/%04d.jpg',n) for n in range(649)]
da=np.array([np.abs(a[i]-a[i-1]).mean() for i in range(1,649)]); db=np.array([np.abs(b[i]-b[i-1]).mean() for i in range(1,649)])
print('corrélation du mouvement',round(float(np.corrcoef(np.log(da+.3),np.log(db+.3))[0,1]),3)); r=(db+1)/(da+1); o=np.argsort(-r)[:14]; print('chez nous plus fort',[(int(i+1),round(float(da[i]),1),round(float(db[i]),1)) for i in sorted(o)]); o=np.argsort(r)[:14]; print('chez nous plus faible',[(int(i+1),round(float(da[i]),1),round(float(db[i]),1)) for i in sorted(o)])
