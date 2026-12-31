# solG4.py : recalage du sol pendant la secousse (55 à 63), retenu près de l'interpolation 54 -> 64, sur le bas du sol seulement
import sys; sys.path.insert(0,'/tmp'); from solB2 import *
import solD3
R={int(k):np.array(v) for k,v in json.load(open('/tmp/solR.json')).items()}; Z=np.load('/tmp/solFin.npz')
def prepT(f):
    w=solD3.poids(f); t=sum(lum(Z[n].astype(np.float32))*v for n,v in w.items()); t=cv2.GaussianBlur(t,(0,0),1.8); return cv2.remap(t,(xs+72).astype(np.float32),(ys-940).astype(np.float32),cv2.INTER_LINEAR)
def cal(L,m,T,M,p0,pr,n=25):
    p=p0.copy(); gy,gx=np.gradient(L); gx,gy=gx.astype(np.float32),gy.astype(np.float32); K=np.diag(pr)
    def r(p): x,y=W(p); w=(lire(m,x,y)>.98)*(M>.5)*(x>0)*(x<719)*(y>Y0+3)*(y<1279); return lire(L,x,y)-T,w,x,y
    def cout(d,w,p): return (np.minimum(np.abs(d),8)**2*w).sum()+((p-p0)[:6]@K@(p-p0)[:6])
    lam=1e-3; d,w,x,y=r(p); c0=cout(d,w,p)
    for k in range(n):
        Gx,Gy=lire(gx,x,y),lire(gy,x,y); J=[]
        for q in range(6): e=np.zeros(8); e[q]=1e-3; x2,y2=W(p+e); J.append((Gx*(x2-x)+Gy*(y2-y))/1e-3)
        J=np.stack([j.ravel() for j in J],1); ww=(w/(1+(d/5)**2)).ravel(); A=(J*ww[:,None]).T@J+K; B=(J*ww[:,None]).T@d.ravel()+K@(p-p0)[:6]; ok=False
        for _ in range(6):
            s=np.linalg.solve(A+lam*np.diag(np.diag(A)),B); q=p.copy(); q[:6]-=s; D=r(q); c=cout(D[0],D[1],q)
            if c<c0*(1-1e-6): ok=True; break
            lam*=5
        if not ok: break
        fini=c0-c<1e-4*c0; p,c0=q,c; d,w,x,y=D; lam/=8
        if fini: break
    return p,(np.minimum(np.abs(d),8)**2*w).sum()/max(w.sum(),1)
if __name__=='__main__':
    pr=np.array([1,1,1,1,1,.3])*3e6*np.array([1,.3,1,1,.6,1])
    for f in range(53,67):
        u=(f-54)/10; p0=R[54]*(1-u)+R[64]*u if 54<=f<=64 else R[f]; L,m=prep(f); T=prepT(f); M=(ys>1068).astype(np.float32); p,e=cal(L,m,T,M,p0,pr); d,w,x,y=(lire(L,*W(p0))-T),0,0,0; print(f,'avant',np.round(p0[:6]*360,1).tolist(),'apres',np.round(p[:6]*360,1).tolist(),'ec %.2f'%e**.5); R[f]=p if 55<=f<=63 else R[f]
    json.dump({str(f):R[f].tolist() for f in R},open('/tmp/solR2.json','w'))
