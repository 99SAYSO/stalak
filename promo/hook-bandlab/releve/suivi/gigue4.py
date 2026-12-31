# phase de balancement par essai : pour chaque phase, on redresse l'icône et on regarde si les images se superposent (variance la plus faible)
import cv2,numpy as np,json,sys
V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/vol.json'))['mur']; S=1
C={'r1c3':(636,312),'r2c3':(636,590),'r3c3':(636,870),'r1c1':(122,312),'r1c2':(380,312),'r2c1':(118,592),'r3c1':(118,872),'r1c0':(-136,312),'r2c0':(-140,592),'r3c0':(-140,872)}
def im(n):
    i=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); d=i.max(2)-i.min(2); ro=cv2.dilate((((i[:,:,2]-i[:,:,1])>45)|(i.max(2)<75)).astype(np.uint8),np.ones((13,13)))>0; g=i.mean(2); g[ro]=np.nan; return g
def droit(g,n,j,c,an,R=112):
    F,dx,dy,ds=V[j]; a,b,e=[np.interp(n,F,q) for q in (dx,dy,ds)]; X,Y=np.meshgrid(np.arange(-R,R+1,2.),np.arange(-R,R+1,2.)); r=np.radians(an); x=c[0]+np.cos(r)*X-np.sin(r)*Y; y=c[1]+np.sin(r)*X+np.cos(r)*Y; return cv2.remap(g,(240+a+e*(x-240)).astype(np.float32),(386+b+e*(y-386)).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=np.nan)
nom=sys.argv[1]; L=[(int(n),0 if int(n)<200 else 1) for n in sys.argv[2].split(',')]; c=C[nom]; G={n:im(n) for n,_ in L}; o=[]
import warnings; warnings.filterwarnings('ignore')
for ph in np.arange(0,2*np.pi,.2):
    P=np.stack([droit(G[n],n,j,c,2.55*np.sin(21*n/30+ph)) for n,j in L]); ok=np.isfinite(P).sum(0)>=max(4,len(L)//2); v=np.nanvar(P-np.nanmean(P[:,ok],1)[:,None,None],0)[ok]; o.append((float(np.sqrt(np.mean(v))),round(float(ph),2)))
o.sort(); print(nom,'meilleures phases',o[:3],'pire',o[-1],'points',int(ok.sum()))
