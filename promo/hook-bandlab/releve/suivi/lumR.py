# lumR.py : la lumière qui glisse sur les lames : part de reflet a(x) par image, au milieu des lames, par rapport au rideau posé
import sys,json; sys.path.insert(0,'/tmp'); from lamesE import *
X=np.linspace(-2.9,2.9,30)
def bande(im,f,y): p=pr(f,np.stack([X,np.full(X.size,y),np.zeros(X.size)],1)).astype(np.float32); return cv2.remap(im,p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0][:,::-1]
S={f:cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32),(0,0),.8) for f in (326,330,334,338,342)}
def statique(y): # couleur du rideau posé à cette hauteur, hors lignes : 75e centile sur ±.18
    return np.median([np.percentile([bande(S[f],f,y+d) for d in np.linspace(-.2,.2,9)],70,axis=0) for f in S],0)
def bas(f): return (np.interp(f,[296,297,298,299,300],[5.4985,5.4035,5.2185,4.9735,4.6735]) if f<300 else 6.2247-.0214*(f-291.461)**2)-.6735
out={}
for f in range(300,314):
    if f>=312: b={312:-2.812,313:-3.70}[f]-.6735
    else: b=bas(f)
    im=cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32),(0,0),.8); A=[]
    for i in range(16):
        y=b+.709+(i+.5)*.6843+.02
        if y>4.72 or y<1.9: continue
        q=np.mean([bande(im,f,y+d) for d in (-.06,0,.06)],0); s=statique(y); a=(q[:,1]-s[:,1])/(197-s[:,1]); A.append((y,a,q))
    if not A: continue
    m=np.median([a for _,a,_ in A],0); out[f]=m.round(3).tolist(); print(f,'hauteurs',[round(float(y),2) for y,_,_ in A],'\n   ',' '.join('%.2f'%v for v in m)); q=A[len(A)//2][2]; print('    couleur à droite',[tuple(int(v) for v in q[k]) for k in (20,23,26,28)])
print('x',' '.join('%.2f'%v for v in X)); json.dump(out,open('/tmp/lumR.json','w'))
