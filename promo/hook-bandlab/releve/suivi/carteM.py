# images floues : on suit le milieu du cadre blanc, étalonné sur les images nettes voisines
from carteK import *
def milieu(I,p,av=10,ap=20,s=S):
    L=points(DM); P=np.array([[l[2],l[3],Zf] for l in L]); N=np.array([[l[4],l[5],0] for l in L]); q=ecran(p,P,s); nq=ecran(p,P+N*.05,s)-q; nq/=np.linalg.norm(nq,axis=1)[:,None]; T=np.arange(-av,ap,.25)
    X=q[:,None]+nq[:,None]*T[None,:,None]; V=map_coordinates(I,[X[...,1],X[...,0]],order=1,mode='constant',cval=-1); o=np.full(len(L),np.nan); h=np.zeros(len(L))
    for i,v in enumerate(V):
        if v.min()<0: continue
        w=np.convolve(np.pad(v,12,'edge'),np.hanning(27)[1:-1]/np.hanning(27).sum(),'valid')[:len(v)]
        k=[j for j in range(4,len(w)-4) if w[j]>=w[j-4:j+5].max()-1e-6 and w[j]-w[max(0,j-60):j+1].min()>45 and w[j]-w[j:j+44].min()>6]
        if not k: continue
        j=min(k,key=lambda j:abs(T[j]-6)); c=(w[j-1]-w[j+1])/(2*(w[j-1]-2*w[j]+w[j+1])-1e-9); o[i]=T[j]+.25*np.clip(c,-1,1); h[i]=w[j]
    return L,q,nq,o,h
if __name__=='__main__':
    C6={r[0]:r[1] for r in json.load(open('/tmp/carC6.json'))}; K={c:dict(zip(range(v[0],235),v[1])) for c,v in ((int(c),v) for c,v in json.load(open('/tmp/eventail8.json')).items())}
    # étalon : distance du bord intérieur au milieu du blanc, côté par côté
    for n,c,p in ((211,2,C6[211]),(217,2,K[2][217]),(222,1,K[1][222]),(224,3,K[3][224]),(233,4,K[4][233])):
        L,q,nq,o,h=milieu(img('/tmp/rh/%04d.png'%n),p); print(n,c,{s:(round(float(np.nanmedian([o[i] for i,l in enumerate(L) if l[0]==s])),2),int(np.isfinite([o[i] for i,l in enumerate(L) if l[0]==s]).sum())) for s in 'gdhb'})
