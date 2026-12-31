import cv2,numpy as np,sys,json
np.set_printoptions(precision=4,suppress=True)
D=27.88; F=1858.7
def valide(im):
    b,g,r=[im[...,i].astype(np.int16) for i in range(3)]
    m=((r>150)&(np.abs(g-b)<26)&(r-g>-6)).astype(np.uint8); return cv2.erode(cv2.medianBlur(m,3),np.ones((5,5),np.uint8))
def rot(rx,ry,rz):
    c,s=np.cos,np.sin; X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]); Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]); Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]); return X@Y@Z
def proj(P): return np.stack([360+F*P[:,0]/(D-P[:,2]),640-F*P[:,1]/(D-P[:,2])],1)
def carre(m,h): # coins d'un carré de demi-côté h posé sur la face avant
    P=np.array([[-h,-h,0],[h,-h,0],[h,h,0],[-h,h,0]],float)@rot(*m[3:]).T+np.array(m[:3]); return proj(P)
def ecc(n,m,taille,dossier='/tmp/im3',modele=cv2.MOTION_AFFINE,marge=.33):
    a=cv2.imread(f'/tmp/rh/{n:04d}.png'); b=cv2.resize(cv2.imread(f'{dossier}/{n:04d}.jpg'),(720,1280),interpolation=cv2.INTER_AREA)
    q=carre(m,taille*marge); x0,y0=np.floor(q.min(0)).astype(int)-6; x1,y1=np.ceil(q.max(0)).astype(int)+6; x0,y0=max(0,x0),max(0,y0); x1,y1=min(720,x1),min(1280,y1)
    k=600/(x1-x0) if x1-x0<300 else 1.
    f=lambda i:cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    A,B=a[y0:y1,x0:x1],b[y0:y1,x0:x1]; va,vb=[cv2.resize(valide(i),None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST) for i in (A,B)]
    g=lambda i:cv2.GaussianBlur(f(i).min(2).astype(np.float32),(0,0),1.5*k)
    W=np.float32([[1,0,0],[0,1,0]]); M=(va&vb)
    try: c,W=cv2.findTransformECC(g(B),g(A),W,modele,(3,150,1e-6),M*255,5)
    except cv2.error: return None
    cx,cy=(x1-x0)/2*k,(y1-y0)/2*k; p=W@np.array([cx,cy,1]); return dict(n=n,c=float(c),W=W[:,:2].tolist(),d=[float((p[0]-cx)/k),float((p[1]-cy)/k)],o=[float((x0+x1)/2),float((y0+y1)/2)],v=float(M.mean()))
if __name__=='__main__':
    piste,taille,de,a,pas=sys.argv[1],float(sys.argv[2]),*map(int,sys.argv[3:6]); doss=sys.argv[6] if len(sys.argv)>6 else '/tmp/im3'
    import os; T=json.load(open(os.environ.get('MOUV','/home/user/stalak/promo/hook-bandlab/assets/mouv.json')))[piste]; S=[]
    from concurrent.futures import ThreadPoolExecutor
    N=[n for n in range(de,a+1,pas) if 0<=n-T['a']<len(T['v'])]
    with ThreadPoolExecutor(4) as ex: S=[r for r in ex.map(lambda n:ecc(n,T['v'][n-T['a']],taille,doss),N) if r]
    for r in S: W=np.array(r['W']); print(f"{r['n']:4d} c {r['c']:.3f} vu {r['v']:.2f}  x {W[0,0]:.3f} y {W[1,1]:.3f}  k {W[0,1]:+.3f} {W[1,0]:+.3f}  d {r['d'][0]:+.1f} {r['d'][1]:+.1f}")
    json.dump(S,open(f'/tmp/ecc-{piste}.json','w'))
