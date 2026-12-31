# comme fitn.py, avec les parties blanches du logo peintes sur la face avant (bien plus précis)
import sys,json,cv2,numpy as np
sys.path.insert(0,'/tmp')
import fit19 as F
from fit19 import *
from scipy.optimize import minimize
EC=F.EC; eX,eY,eS=EC['icone']; K=2
def blancs():
    a=cv2.imread('/tmp/rh/0586.png').astype(int); w=((a.min(2)>165)).astype(np.uint8); m=np.zeros_like(w); h=int(eS/2*.93); m[int(eY-h):int(eY+h),int(eX-h):int(eX+h)]=1; w=cv2.morphologyEx(w*m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); return cv2.morphologyEx(w,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
W=blancs(); BL={}
for n,o in enumerate(EC['m']):
    m=np.zeros_like(W); cv2.fillPoly(m,[np.round(np.array(o['p'])).astype(np.int32)],1); ct,hi=cv2.findContours(W&m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); L=[]
    for c in ct:
        if cv2.contourArea(c)>25: q=cv2.approxPolyDP(c,1.2,True)[:,0,:].astype(float)-o['c']; L.append(np.stack([q[:,0],-q[:,1]],1))
    BL[n]=L
def peintW(n,x,y,R,e,box):
    im=peint(n,x,y,R,e,box,K); f=im==1
    if not f.any() or not BL[n]: return im
    H=.29/.015; x0,y0,_,_=box; m=np.zeros_like(im); Q=[]
    for q in BL[n]: w=np.c_[q,np.full(len(q),H)]@R.T*e; s=1/(1-w[:,2]*.015/(D-Z0)); Q.append(np.round(np.stack([360+(x-360+w[:,0])*s-x0,640+(y-640-w[:,1])*s-y0],1)*K*16).astype(np.int32))
    cv2.fillPoly(m,Q,1,shift=4); im[f&(m>0)]=4; return im
def doux(f,Q):
    i=0;N=len(Q)
    while i<N-2 and f>Q[i+1][0]: i+=1
    a,b=Q[i],Q[i+1];h=b[0]-a[0];u=min(1,max(0,(f-a[0])/h)); return [v+(w-v)*u for v,w in zip(a[1:],b[1:])]
def Rxyz(rx,ry,rz):
    X=np.array([[1,0,0],[0,np.cos(rx),-np.sin(rx)],[0,np.sin(rx),np.cos(rx)]]);Y=np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]]);Z=np.array([[np.cos(rz),-np.sin(rz),0],[np.sin(rz),np.cos(rz),0],[0,0,1]]); return X@Y@Z
def cible(f,box,graine=None):
    i=cv2.imread('/tmp/rh/%04d.png'%f)[box[1]:box[3],box[0]:box[2]]; i=cv2.resize(i,None,fx=K,fy=K,interpolation=cv2.INTER_LINEAR).astype(int); b,g,r=i[...,0],i[...,1],i[...,2]; c=np.zeros(b.shape,np.uint8)
    rouge=(r>95)&(b<60)&(g<75); c[rouge&(r<=172)]=2; c[rouge&(r>172)]=3; c[rouge&(r>205)&(g>24)]=1; c[(r>185)&(g>60)&(g<175)&(b<165)&(r-g>45)]=1; c[(r>198)&(g>178)&(b>175)&(abs(r-b)<26)]=4
    peigne=(r>75)&(b<150)&(g<75)&(r>b+10); m=((c>0)|peigne).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); nb,l,st,_=cv2.connectedComponentsWithStats(m)
    if graine is None: j=1+np.argmax(st[1:,4])
    else:
        gx,gy=int((graine[0]-box[0])*K),int((graine[1]-box[1])*K); z=l[max(0,gy-40):gy+40,max(0,gx-40):gx+40]; z=z[z>0]; j=np.bincount(z).argmax() if len(z) else 1+np.argmax(st[1:,4])
    G=l==j; c=np.where((c==0)&G,9,c); return np.where(G,c,0)
def pose0(n,f):
    o=EC['m'][n]; q=doux(f,o['k']); z=o['k'][-1]; ordre=o.get('ordre') or ('XYZ' if abs(z[3])>abs(z[4]) else 'ZYX'); return [q[0],q[1],(Rxyz if ordre=='XYZ' else Rzyx)(*q[2:5]),q[5] if len(q)>5 else 1]
PAL=np.array([[30,0,0],[0,160,255],[0,0,120],[0,0,210],[255,255,255]]+[[60,60,60]]*5,np.uint8)
def suit(ns,box,fs,libres,P,trace=True,tours=2,es=2):
    S={n:[] for n in ns}; L=[]
    def tout(P):
        im=np.zeros(((box[3]-box[1])*K,(box[2]-box[0])*K),np.uint8)
        for n in reversed(ns): q=P[n]; a=peintW(n,q[0],q[1],q[2],q[3],box); im=np.where(a>0,a,im)
        return im
    def cout(c,P): im=tout(P); a=im>0; b=c>0; i=a&b&(c!=9); return ((a!=b).sum()+.7*((im!=c)&i).sum())/max(1,b.sum())
    for f in fs:
        c=cible(f,box,(P[ns[0]][0],P[ns[0]][1]))
        for tour in range(tours):
            for n in libres:
                x,y,R,e=P[n]
                def ob(q): Q=dict(P); Q[n]=[q[0],q[1],Rv(q[2:5])@R,e*(1+q[5])]; return cout(c,Q)+.4*max(0,abs(e*(1+q[5])-1)-.1)
                best=None; p0=np.array([x,y,0,0,0,0.])
                for k in range(es):
                    pas=np.array([6,6,.2,.2,.2,.03])*(1 if k==0 else -.7); T=[p0]+[p0+pas*np.eye(6)[j] for j in range(6)]; r=minimize(ob,p0,method='Nelder-Mead',options=dict(initial_simplex=np.array(T),maxiter=330,xatol=1e-3,fatol=1e-5))
                    if best is None or r.fun<best.fun: best=r
                    p0=best.x
                q=best.x; P[n]=[q[0],q[1],Rv(q[2:5])@R,e*(1+q[5])]
        s=cout(c,P)
        for n in libres: S[n].append([f,round(float(P[n][0]),1),round(float(P[n][1]),1)]+[round(float(a),3) for a in eul(P[n][2])]+[round(float(P[n][3]),3),round(float(s),3)])
        if trace: print(f,'reste %.3f'%s,{n:S[n][-1][1:-1] for n in libres},flush=True)
        L.append(np.vstack([PAL[c],PAL[tout(P)]]))
    return S,np.hstack(L),P
if __name__=='__main__':
    ns=[int(v) for v in sys.argv[1].split(',')]; box=[int(v) for v in sys.argv[2].split(',')]; fs=[int(v) for v in sys.argv[3].split(',')]; libres=[int(v) for v in sys.argv[4].split(',')]; nom=sys.argv[5]; init=json.loads(sys.argv[6]) if len(sys.argv)>6 else {}
    P={n:([init[str(n)][0],init[str(n)][1],Rzyx(*init[str(n)][2:5]),init[str(n)][5]] if str(n) in init else pose0(n,fs[0])) for n in ns}
    S,L,_=suit(ns,box,fs,libres,P); cv2.imwrite('/tmp/v/fw%s.jpg'%nom,L[::2,::2]); json.dump(S,open('/tmp/fw%s.json'%nom,'w'))
