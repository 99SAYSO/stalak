# ligne mur/sol pendant les éclats : première marche du vert (mur plus clair que le sol), par colonnes libres ; puis bord bas de l'éclat
import cv2,numpy as np,json,sys
H=json.load(open('/tmp/horizons.json'))
def marche(o,x0,x1,y0,y1):
    g=np.median(o[y0:y1,x0:x1,1].astype(np.float32),1); g=cv2.GaussianBlur(g.reshape(-1,1),(1,1),0).ravel(); d=g[4:]-g[:-4]; i=int(np.argmin(d)); 
    if d[i]>-9: return None
    s=d[max(0,i-3):i+4]; w=np.minimum(0,s); k=np.arange(max(0,i-3),max(0,i-3)+len(s)); return y0+2+float((k*w).sum()/w.sum())+.5, float(d[i])
for a,b,y0,y1,y2,y3 in ((374,392,1030,1085,1110,1175),(584,604,985,1050,1105,1180)):
    for n in range(a,b):
        o=cv2.imread('/tmp/rh/%04d.png'%n); r=[]
        for (u,v) in ((y0,y1),(y2,y3)):
            L=[]
            for x in range(0,720,40):
                m=marche(o,x+4,x+36,u,v)
                if m: L.append((x+20,round(m[0],1)))
            r.append(L)
        print(n,'ancien',[round(q) for q in H[str(n)]],'ligne',[(x,y) for x,y in r[0]][:18],'| bas éclat',[y for x,y in r[1]][:14])
