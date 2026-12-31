# suivi fin des étiquettes sur l'original : suivE.py plan sortie.json  (part des trajectoires d'assets/vol.json)
import cv2,numpy as np,json,sys
from concurrent.futures import ProcessPoolExecutor
P=sys.argv[1]; V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))[P]; T=[cv2.imread('/tmp/etq/%d.png'%i).astype(np.float32) for i in range(8)]
R=1.155/4.456 if P=='B' else 158/640; NA,NB=44,13
a,b=np.meshgrid((np.arange(NA)+.5)/NA-.5,((np.arange(NB)+.5)/NB-.5)); a=a.ravel()*.965; b=b.ravel()*.90 # points de l'intérieur
ra=np.concatenate([np.linspace(-.5,.5,26)]*2+[np.full(8,-.5-.035),np.full(8,.5+.035)]); rb=np.concatenate([np.full(26,-.5-.035/R),np.full(26,.5+.035/R),np.linspace(-.42,.42,8),np.linspace(-.42,.42,8)]) # anneau juste dehors
IM={}
def im(f):
    if f not in IM: IM[f]=cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f),(0,0),.8).astype(np.float32)
    return IM[f]
def lire(I,x,y): return cv2.remap(I,x.astype(np.float32).reshape(1,-1),y.astype(np.float32).reshape(1,-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(-300,-300,-300))[0]
def gabarit(i,L): # texture floutée à la taille vue
    t=T[i]; k=max(.6,660/max(L,30)*.75); t=cv2.GaussianBlur(t,(0,0),k); return cv2.remap(t,((a/1.0055+.5)*660).astype(np.float32).reshape(1,-1),((b/1.0+.5)*172).astype(np.float32).reshape(1,-1),cv2.INTER_LINEAR)[0], np.median(T[i][8:14,200:600].reshape(-1,3),0)
def score(I,i,p,p0,G):
    x,y,L,q=p; c,s=np.cos(np.radians(q)),np.sin(np.radians(q)); A,B=a*L,b*L*R; d=np.linalg.norm(lire(I,x+A*c+B*s,y-A*s+B*c)-G[0],axis=1); k=np.exp(-(d/48)**2)
    A,B=ra*L,rb*L*R; e=np.linalg.norm(lire(I,x+A*c+B*s,y-A*s+B*c)-G[1],axis=1); o=np.exp(-(e/40)**2)
    return k.mean()-.55*o.mean()-.00012*((p[0]-p0[0])**2+(p[1]-p0[1])**2)-.8*abs(np.log(L/p0[2]))**2-.00004*(q-p0[3])**2
def suivre(n):
    o=V[n]; r=[]
    for k,p0 in enumerate(o['v']):
        f=o['a']+k
        if f>648: break
        I=im(f); p0=np.array(p0,float); G=gabarit(o['i'],p0[2]); best=p0.copy(); sb=score(I,o['i'],best,p0,G); s0=sb
        dep=[p0+np.array([dx,dy,0,0]) for dx in (-16,-8,0,8,16) for dy in (-16,-8,0,8,16)]; ss=[score(I,o['i'],p,p0,G) for p in dep]; ordre=np.argsort(ss)[::-1][:3]
        for j in ordre:
            p=dep[j].copy(); s=ss[j]; pas=np.array([6,6,.08*p0[2],5.])
            while pas[0]>.35:
                bouge=False
                for c in range(4):
                    for g in (-1,1):
                        z=p.copy(); z[c]+=g*pas[c]; t=score(I,o['i'],z,p0,G)
                        if t>s+1e-5: p,s,bouge=z,t,True
                if not bouge: pas/=2
            if s>sb: best,sb=p,s
        r.append([*[round(float(v),2) for v in best],round(float(sb),3),round(float(s0),3)])
    return n,r
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: S=dict(ex.map(suivre,range(len(V))))
    json.dump(S,open(sys.argv[2],'w'))
    for n in range(len(V)):
        o=V[n]; print('r',n,'i',o['i'])
        for k,p in enumerate(S[n]):
            d=np.array(p[:4])-o['v'][k]; print('   %d  avant (%.0f,%.0f,%.0f,%.0f)  écart %+5.1f %+5.1f  L %+5.1f  q %+5.1f   note %.2f (avant %.2f)'%(o['a']+k,*o['v'][k],*d,p[4],p[5]))
