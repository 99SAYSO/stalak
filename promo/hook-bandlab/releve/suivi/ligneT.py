# ligne du sol exacte (gauche, droite) sur tous les plans violets et de nuit : première marche nette par colonne, droite la plus partagée
import cv2,numpy as np,json,sys
from concurrent.futures import ProcessPoolExecutor
H=json.load(open('/tmp/horizons.json')); GX={**{n:[1032+(n-372)*2.8,1040+(n-372)*2.4] for n in range(374,378)},378:[1072.5]*2,379:[1069]*2,380:[1065.5]*2,381:[1063]*2,382:[1061]*2,383:[1060,1062],384:[1059,1062],385:[1058,1062],386:[1058,1062]}
def une(n):
    a0,b0=GX.get(n,H[str(n)]); o=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); s=o[:,:,1]*1.5+o[:,:,2]+(o[:,:,0]*.6 if n<476 and n>=453 or 400<=n<426 else 0); P=[]
    for x in range(4,712,12):
        yc=a0+(b0-a0)*x/720; y0=int(yc-22); g=np.median(s[y0:y0+44,x:x+12],1); d=g[3:]-g[:-3]; i=int(np.argmin(d))
        if d[i]>-12 or i<2 or i>38: continue
        k=np.arange(i-2,i+3); w=np.minimum(0,d[i-2:i+3]); P.append((x+6,y0+1.5+float((k*w).sum()/w.sum())+.5))
    if len(P)<4: return n,None,len(P)
    P=np.array(P); best=(0,None)
    for i in range(len(P)):
        for j in range(i+1,len(P)):
            if P[j,0]-P[i,0]<100: continue
            b=(P[j,1]-P[i,1])/(P[j,0]-P[i,0]); 
            if abs(b)>.09: continue
            r=np.abs(P[:,1]-P[i,1]-b*(P[:,0]-P[i,0]))<.8; c=r.sum()
            if c>best[0]: best=(c,r)
    if best[0]<4: return n,None,int(best[0])
    q=np.polyfit(P[best[1]][:,0],P[best[1]][:,1],1); return n,[round(float(q[1]),2),round(float(q[1]+q[0]*720),2)],int(best[0])
if __name__=='__main__':
    L=[n for n in list(range(345,538))+list(range(586,649))]
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(une,L,chunksize=8))
    json.dump({n:v for n,v,c in R},open('/tmp/lignes.json','w')); 
    for n,v,c in R: print(n,v,c,'ancien',[round(q,1) for q in H[str(n)]]) if (v is None or c<12 or n%8==0 or (376<=n<=390)) else 0
