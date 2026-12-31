# portG.py : écrit assets/portique.png (poutre sans lumière), portique-l.png (ce que la lumière ajoute), portique-g.png, portique-d.png (poteaux), portique.json (lumière qui passe) et la piste portE
import sys; sys.path.insert(0,'/tmp'); import cv2,numpy as np,json
from portF import *; from scipy.ndimage import gaussian_filter1d as gf, gaussian_filter as gg
ZP=.9; PB=(-3.855,3.806,5.02,6.555,.17); e=130; s=3; n=e*s
X=-4+(np.arange(8*n)+.5)/n; Y=6.7-(np.arange(2*n)+.5)/n; XX,YY=np.meshgrid(X,Y); x0,x1,y0,y1,r=PB
# distance au bord et direction du bord (rectangle arrondi)
cx=np.clip(XX,x0+r,x1-r); cy=np.clip(YY,y0+r,y1-r); vx,vy=XX-cx,YY-cy; h=np.hypot(vx,vy); dans=h<1e-9
dc=np.stack([XX-x0,x1-XX,YY-y0,y1-YY]); k=dc.argmin(0); dist=np.where(dans,dc.min(0),r-h); nx=np.where(dans,np.choose(k,[-1,1,0,0]),vx/np.maximum(h,1e-9)); ny=np.where(dans,np.choose(k,[0,0,-1,1]),vy/np.maximum(h,1e-9))
CO=np.array([14,9,15.]); B1,B2,B3=.028,.056,.075
def bandes(c1,c2,c3): return np.select([dist[...,None]<B1,dist[...,None]<B2,dist[...,None]<B3],[np.array(c,float)*np.ones(XX.shape+(3,)) for c in (c1,c2,c3)],CO)
dr=bandes((205,118,120),(55,22,24),(20,9,10)); ga=bandes((185,56,57),(84,12,11),(39,18,18)); ha=bandes((100,14,19),(62,30,33),CO); ba=bandes((27,10,11),CO,CO)
cote=np.where(nx[...,None]>0,dr,ga); wh=np.clip((ny-.75)/.23,0,1)[...,None]; wb=np.clip((-ny-.2)/.5,0,1)[...,None]; P=cote*(1-wh)*(1-wb)+ha*wh+ba*wb
LC=np.array([60,63,62.]); LH=np.array([91,105,99.]); lum=np.where((dist[...,None]>=B1)&(dist[...,None]<B2),LH*wh+LC*wb,np.where(dist[...,None]<B1,0,np.where(dist[...,None]<B3,LC*np.maximum(wh,wb),LC)))
al=np.clip(dist*n+.5,0,1); red=lambda a: cv2.resize(a.astype(np.float32),(8*e,2*e),interpolation=cv2.INTER_AREA)
P,lum=red(P),red(lum); c0,c1=round((x0+4)*e),round((x1+4)*e); l0,l1=round((6.7-y1)*e),round((6.7-y0)*e); print('poutre',c0,c1,l0,l1)
cv2.imwrite(ICI+'portique.png',P[l0:l1,c0:c1,::-1].clip(0,255).round().astype(np.uint8)); cv2.imwrite(ICI+'portique-l.png',(lum[l0:l1,c0:c1,::-1]*2).clip(0,255).round().astype(np.uint8))
# poteaux : bande de face, prolongée jusque sous la poutre (de y = 5,06 à -4,9)
for nom,sor,x0,g,d in (('PG','g',-3.72,-3.66,-3.0),('PD','d',2.94,2.96,3.64)):
    a=np.load('/tmp/%s.npy'%nom).copy(); a[:31]=a[31]; a=np.concatenate([np.repeat(a[31:32],16,0),a])[:,round((g-x0)*100):round((d-x0)*100)]; cv2.imwrite(ICI+'portique-%s.png'%sor,a.clip(0,255).round().astype(np.uint8)); print(sor,a.shape)
# lumière : poutre 31 colonnes x 4 rangées, poteau droit 12 hauteurs
XX=np.linspace(-3.6,3.6,31); YY=[6.38,5.98,5.58,5.18]; HH=np.linspace(4.6,-4.2,12); LP=[]; LD=[]
def moy(f,x,y,z,dx,dy):
    q=[]; 
    for ax in np.linspace(-dx,dx,3):
        for ay in np.linspace(-dy,dy,3): q.append((x+ax,y+ay,z))
    p=pr(f,q).astype(np.float32); return cv2.remap(IM[f],p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0].mean(0),bool(MA[f][np.clip(p[:,1].astype(int),0,1279),np.clip(p[:,0].astype(int),0,719)].any())
for f in F:
    L=np.zeros((4,31))
    for j,y in enumerate(YY):
        v=np.array([moy(f,x,y,ZP,.08,.04)[0].mean() for x in XX]); ok=abs(XX)>1.75; L[j]=np.interp(XX,XX[ok],v[ok])
    LP.append(np.clip((L-13)/61,0,1.2))
    v=[]; 
    for y in HH:
        c,mm=moy(f,3.27,y,.3,.08,.1); v.append(np.nan if mm else np.clip((c.mean()-14)/61,0,1.2))
    v=np.array(v); g=~np.isnan(v); LD.append(np.interp(np.arange(12),np.arange(12)[g],v[g]) if f<319 else np.zeros(12))
LP=gf(np.array(LP),.7,axis=0); LD=gf(np.array(LD),.7,axis=0); LP[LP<.02]=0; LD[LD<.02]=0
np.set_printoptions(linewidth=230,precision=2,suppress=True); print('poteau',[ (F[i],LD[i]) for i in (0,8,16,22,26,30)]); print('poutre haut',[(F[i],LP[i][0][::3]) for i in (0,8,16,24,40,61)])
json.dump(dict(a=283,x=[-3.6,3.6],y=YY,h=[4.6,-4.2],poutre=np.round(LP,2).tolist(),droit=np.round(LD,2).tolist()),open(ICI+'portique.json','w'),separators=(',',':'))
v=[]
for f in F: R,t=pose(f); v.append([round(float(q),4) for q in (*t,*Ro.from_matrix(R).as_euler('XYZ'))])
M=json.load(open(ICI+'mouv.json')); M['portE']=dict(a=283,v=v); open(ICI+'mouv.json','w').write(json.dumps(M)); print(v[0],v[-1])
