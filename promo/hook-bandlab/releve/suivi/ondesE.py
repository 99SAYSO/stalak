import cv2,numpy as np,json
i=cv2.imread('/tmp/v/ecrE-orig.png').astype(np.float32); B,G,R=[i[...,k] for k in range(3)]
O={}
for n,x0,x1,y0,y1,c in (('Vocals',148,460,386,490,'G'),('Adlibs',276,566,556,660,'G'),('Beat',134,602,724,830,'B'),('Bass',212,572,894,1000,'R')):
    a={'G':G,'B':B,'R':R}[c][y0:y1,x0:x1]; f=np.percentile(a,30); m=np.clip((a-f)/(np.percentile(a,99.5)-f),0,1); col=m.sum(0); col=cv2.GaussianBlur(col.reshape(1,-1),(5,1),0).ravel()
    cy=y0+float((m.sum(1)*np.arange(m.shape[0])).sum()/m.sum())
    pk=[x for x in range(2,len(col)-2) if col[x]==col[x-2:x+3].max() and col[x]>2]; pk=[p for k,p in enumerate(pk) if k==0 or p-pk[k-1]>5]; d=np.diff(pk); pas=float(np.median(d))
    # barres au pas régulier
    best=max(((sum(col[int(round(o+k*pas))] for k in range(int((len(col)-1-o)//pas)+1) if int(round(o+k*pas))<len(col)),o,pas) for pas in np.arange(pas-.6,pas+.6,.02) for o in np.arange(0,pas,.5)),key=lambda t:t[0]/((len(col)-t[1])//t[2]+1)); _,o,p=best
    N=int((len(col)-1-o)//p)+1; H=[]
    for k in range(N):
        x=int(round(o+k*p)); x=min(x,len(col)-2); H.append(round(float((m[:,max(0,x-1):x+2].max(1)>.42).sum()),0))
    print(n,'centre y %.0f'%cy,'pas %.2f'%p,'première x %.1f'%(x0+o),'nb',N,H); O[n]=dict(cy=cy,pas=p,x=x0+o,h=H)
json.dump(O,open('/tmp/ondesE.json','w'))
def c(x,y,r=3): return i[y-r:y+r+1,x-r:x+r+1].reshape(-1,3).mean(0)[::-1].astype(int).tolist()
print('fond', {(x,y):c(x,y) for y in (60,90,205,330,345,505,515,680,850,1010,1200,1250) for x in (20,300,605)})
print('panneau',[c(x,265) for x in (40,220,400,560)],'carrés',c(31,430),c(78,430),c(31,600),'niveau',c(40,471),c(93,471),'bloc',[c(150,480),c(280,650),c(140,825),c(215,995),c(400,1168)],'entête',[c(150,368),c(280,538),c(140,706),c(215,876)],'rond',c(466,265),'titre',c(150,150,1),'play',c(150,264,1))
