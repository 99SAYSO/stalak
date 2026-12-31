# suit le mot « BandLab » image par image dans l'original : six nombres (a b c d e f, repère 1080 du corps 92 px) et le flou
import sys; sys.argv=[sys.argv[0],'/tmp/n1',*sys.argv[1:]]
src=open('/tmp/nomQ.py').read().split('for n,B in')[0]; exec(src)
import json
from scipy.optimize import minimize_scalar
def fin(n,B):
    i=cv2.imread('/tmp/rh/%04d.png'%n); y0,y1,x0,x1=B; q=i[y0:y1,x0:x1].astype(np.float32); ro=cv2.dilate(((q[...,2]-q[...,1])>22).astype(np.uint8),np.ones((7,7)))>0; q=q.mean(2); q[ro]=np.median(q[~ro]); f=cv2.GaussianBlur(cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((31,31))),(0,0),6); s=(1-q/f).clip(0,1); s[ro]=0; s/=np.percentile(s,99.5); s=s.astype(np.float32); b=s>.5; k_,l,st,_=cv2.connectedComponentsWithStats(b.astype(np.uint8)); b=np.isin(l,[k for k in range(1,k_) if st[k,4]>40]); ys,xs=np.where(b)
    sx=(xs.max()-xs.min())/(BX[1]-BX[0]); M=np.float32([[1/sx,0,BX[0]-xs.min()/sx],[0,1/sx,BX[3]-ys.max()/sx]]); best=None; E=[]; M0=M
    for ang in (0,4,-3,6.5,-6.5):
        c0=np.array([(xs.min()+xs.max())/2,(ys.min()+ys.max())/2]); R=cv2.getRotationMatrix2D((float(c0[0]),float(c0[1])),ang,1.); M1=(np.vstack([M0,[0,0,1]])@np.vstack([R,[0,0,1]]))[:2].astype(np.float32); K=cv2.GaussianBlur(m,(0,0),1.6/sx)
        try: _,M2=cv2.findTransformECC(s,K,M1,cv2.MOTION_AFFINE,(3,200,1e-7),None,1)
        except cv2.error: continue
        P=cv2.warpAffine(K,M2,(s.shape[1],s.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP); a=float((P*s).sum()/(P*P).sum()); r=float(((a*P-s)**2).sum()/(s*s).sum())
        if best is None or r<best[0]: best=(r,1.6,M2,a)
        if r<.12: break
    M=best[2]
    for fl in (.7,.85,1,1.15,1.3,1.45,1.6,1.8,2,2.2,2.4,2.7):
        K=cv2.GaussianBlur(m,(0,0),fl/sx)
        try: _,M2=cv2.findTransformECC(s,K,M.copy(),cv2.MOTION_AFFINE,(3,200,1e-7),None,1)
        except cv2.error: continue
        P=cv2.warpAffine(K,M2,(s.shape[1],s.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP); a=float((P*s).sum()/(P*P).sum()); r=float(((a*P-s)**2).sum()/(s*s).sum())
        E.append((fl,r))
        if r<=best[0]: best=(r,fl,M2,a)
    r,fl,M2,a=best; k=[q[0] for q in E].index(fl) if fl in [q[0] for q in E] else 0
    if 0<k<len(E)-1: p=np.polyfit(*zip(*E[k-1:k+2]),2); fl=float(-p[1]/2/p[0]) if p[0]>0 else fl
    I=cv2.invertAffineTransform(M2) # modèle (corps 240, origine 60;240) -> découpe
    # noir au centre des lettres : niveau du mot
    nv=float(np.percentile(q,1.5))
    return dict(n=n,M=[float(v) for v in I.ravel()],x0=x0,y0=y0,fl=fl,r=round(r,4),a=round(a,3),noir=round(nv))
def boite(n):
    d=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))['icJ' if n>300 else 'icA']; v=d['v'][n-d['a']]; D=9.6/np.tan(np.radians(19)); s=D/(D-v[2]); cx=(v[0]*s*100+540)/1.5; cy=(960-(v[1]-4.72)*s*100)/1.5; h=44*s; w=165*s; return int(cy-h),int(cy+h),max(0,int(cx-w)),min(720,int(cx+w))
a,b=int(sys.argv[2]),int(sys.argv[3]); out=[]
for n in range(a,b):
    try: out.append(fin(n,boite(n)))
    except Exception as e: print(n,'raté',str(e)[:80])
json.dump(out,open(f'/tmp/nomS-{a}.json','w'))
