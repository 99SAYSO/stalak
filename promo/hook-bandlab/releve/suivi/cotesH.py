import cv2,numpy as np,json
from scipy.optimize import minimize
from scipy.ndimage import map_coordinates
def lire(n):
    g=cv2.imread(f'/tmp/rh/{n:04d}.png').astype(np.float32); g=cv2.GaussianBlur(g,(0,0),1.5); gx=np.abs(np.stack([cv2.Sobel(g[:,:,c],cv2.CV_32F,1,0) for c in range(3)])).sum(0); gy=np.abs(np.stack([cv2.Sobel(g[:,:,c],cv2.CV_32F,0,1) for c in range(3)])).sum(0); return np.minimum(gx,140),np.minimum(gy,140)
def score(p,GX,GY,s,xc,r):
    cx,cy,h,a=p; w=h*r; c,si=np.cos(a),np.sin(a); R=lambda u,v:(cx+u*c-v*si,cy+u*si+v*c); t=0;k=0
    v=np.linspace(-h/2+.09*h,h/2-.09*h,160); x,y=R(np.full_like(v,s*w/2),v); ok=(x>1)&(x<718); 
    if ok.sum()>20: t+=map_coordinates(GX,[y[ok],x[ok]],order=1).mean()*1.2; k+=1.2
    u=np.linspace(-w/2+.09*h,w/2-.09*h,120)
    for e in(-1,1):
        x,y=R(u,np.full_like(u,e*h/2)); ok=(x>1)&(x<718)&((x<xc[0]-6) if s<0 else (x>xc[1]+6))
        if e>0 and s<0: ok&=~((y>983)&(y<1064)) if False else True
        if ok.sum()>8: t+=map_coordinates(GY,[y[ok],x[ok]],order=1).mean(); k+=1
    return -t/max(k,1e-6)
def ajuste(n,s,p0,xc,r=.504,larg=(14,14,16,.03)):
    GX,GY=lire(n); best=None
    for d in [(0,0,0,0)]+[tuple((np.random.RandomState(i).rand(4)*2-1)*np.array(larg)) for i in range(40)]:
        q=minimize(score,np.array(p0)+d,args=(GX,GY,s,xc,r),method='Nelder-Mead',options=dict(initial_simplex=np.array(p0)+d+np.vstack([np.zeros(4),np.diag([4,4,6,.01])]),maxiter=300,xatol=.05,fatol=.01))
        if abs(q.x[2]-p0[2])>30 or abs(q.x[3]-p0[3])>.05: continue
        if best is None or q.fun<best.fun: best=q
    return best
def init(tl,bl,s,r=.504):
    tl,bl=np.array(tl,float),np.array(bl,float); d=bl-tl; h=np.hypot(*d); a=np.arctan2(-d[0],d[1]); m=(tl+bl)/2; u=np.array([np.cos(a),np.sin(a)]); c=m-s*u*h*r/2; return [c[0],c[1],h,a]
if __name__=='__main__':
    I={474:((99.5,456.6),(119.5,1026),(623.5,441),(597.5,1008),(170,550)),475:((63,472),(99.6,1020),(639,453.5),(616,1000),(180,532)),476:((40,479.6),(72,1013),(685,469),(643.5,996),(188,523)),477:((17,484),(57,1008),(700,475),(656,996),(197,517)),478:((-3,487),(38,1000),(717,480),(669.5,1008),(200,516)),480:((-18,484),(23,990),(722,477),(674,997),(208,508)),483:((-18,482),(26,996),(724,476),(682,996),(212,504)),492:((-18,480),(27.6,993),(724,476),(677,996),(215,502))}
    for n,(a,b,c,d,xc) in I.items():
        for s,p0 in((-1,init(a,b,-1)),(1,init(c,d,1))):
            q=ajuste(n,s,p0,xc); print(n,'gauche' if s<0 else 'droite','départ',np.round(p0,3).tolist(),'trouvé',None if q is None else (np.round(q.x,3).tolist(),round(q.fun,1)),flush=True)
