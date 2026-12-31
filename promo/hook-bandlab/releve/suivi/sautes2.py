import cv2,numpy as np
def lit(f,n): im=cv2.imread(f%n); return cv2.cvtColor(cv2.resize(im,(180,320),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32)[84:264]
def cel(a,b): d=np.abs(a-b); return d.reshape(12,15,12,15).mean((1,3))
a=[lit('/tmp/rh/%04d.png',n) for n in range(649)]; b=[lit('/tmp/fin3/%04d.jpg',n) for n in range(649)]
R=[]
for i in range(1,649):
    x,y=cel(a[i],a[i-1]),cel(b[i],b[i-1]); 
    if max(x.mean(),y.mean())<2: continue
    c=np.corrcoef(np.sqrt(x).ravel(),np.sqrt(y).ravel())[0,1]; R.append((round(float(c),2),i,round(float(x.mean()),1),round(float(y.mean()),1)))
R.sort(); print(len(R),'images en mouvement ; ressemblance médiane',np.median([r[0] for r in R])); print(R[:40])
