# solF.py : textures finales du sol des plans A et J (5 moments), trous des lettres bouchés par les autres moments, et table du recalage lissée dans le temps
import sys; sys.path.insert(0,'/tmp'); from solD3 import *
R={int(k):np.array(v) for k,v in json.load(open('/tmp/solR.json')).items()}
G['a2']=[61,62,63,64]+list(range(73,81))
TX={}
for n,F in G.items():
    S=[];M=[]
    for f in F:
        i=img(f); m=masque(i); m=cv2.erode(m,np.ones((5,5),np.uint8)).astype(np.float32); x,y=W2(R[f],X2,Y2); w=((lire(m,x,y)>.99)*(x>1)*(x<718)*(y>Y0+4)*(y<1276)).astype(np.float32); S.append(cv2.remap(i,x.astype(np.float32),(y-Y0).astype(np.float32),cv2.INTER_LINEAR)); M.append(w)
    S=np.stack(S); M=np.stack(M); N=M.sum(0); Q=np.where(M[...,None]>0,S,np.nan); TX[n]=(np.nan_to_num(np.nanmedian(Q,0)) if N.max()>0 else S[0],N)
def nb(T,m,s): k=cv2.GaussianBlur(m,(0,0),s); return cv2.GaussianBlur(T*m[...,None],(0,0),s)/np.maximum(k,1e-4)[...,None],k
fin={}
for n,(T,N) in TX.items():
    m=(N>=3).astype(np.float32); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); S=np.zeros_like(T); K=np.zeros_like(m)
    for o,(T2,N2) in TX.items():
        if o==n: continue
        m2=(N2>=3).astype(np.float32); c=m*m2; d,k=nb((T-T2),c,14); e=np.clip(k*6,0,1); S+=(T2+d*e[...,None])*(m2*1.)[...,None]; K+=m2
    A=S/np.maximum(K,1e-3)[...,None]; mA=(K>0)*(1-m); P=T*m[...,None]+A*mA[...,None]; m3=np.clip(m+mA,0,1); b=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),2.); 
    fin[n]=bouche(P,m3*3,3); print(n,'connu %.2f, repris ailleurs %.2f, reste %.2f'%(m.mean(),mA.mean(),1-m3.mean()))
H=[]
for n in fin:
    T=fin[n].astype(np.float32); f1=cv2.GaussianBlur(T,(0,0),.9); f2=cv2.GaussianBlur(T,(0,0),12,borderType=cv2.BORDER_REPLICATE); k=np.clip((Y2-1140)/22,0,1)[...,None]; fin[n]=f1*(1-k)+f2*k
np.savez('/tmp/solFin.npz',**fin)
from scipy.signal import savgol_filter as sg
def lisse(F,trous=()):
    A=np.array([R[f][:6] for f in F]); o=A.copy(); k=[]; 
    for f in F:
        if f in trous: continue
        k.append(f)
    grp=[]; 
    for f in k:
        if grp and f==grp[-1][-1]+1: grp[-1].append(f)
        else: grp.append([f])
    for g in grp:
        i=[F.index(f) for f in g]
        if len(g)>=9: o[i]=sg(A[i],min(11,len(g)-(1-len(g)%2)),2,axis=0)
    return o
LA=lisse(FA,trous=range(55,65)); LJ=lisse(FJ); print('lissage : ecart max (px)',np.round(np.abs(LA-np.array([R[f][:6] for f in FA])).max(0)*np.array([360,60,360,360,60,360]),1))
D='/home/user/stalak/promo/hook-bandlab/assets/'; vieux=json.load(open(D+'sol-aj.json')); json.dump({'tuiles':vieux['tuiles'],'x':-72,'y':940,'l':864,'h':540,'cles':{'A':[[0,6],[1,40],[2,70]],'J':[[3,543],[4,572]]},'A':np.round(LA,5).tolist(),'J':np.round(LJ,5).tolist()},open(D+'sol-aj.json','w'),separators=(',',':'))
cv2.imwrite(D+'sol-aj.png',np.vstack([np.clip(fin[n],0,255).round().astype(np.uint8) for n in ('a0','a1','a2','j0','j1')]),[cv2.IMWRITE_PNG_COMPRESSION,9])
c=lambda i:np.clip((i-150)*2.55,0,255).astype(np.uint8); cv2.imwrite('/tmp/texF.jpg',np.vstack([c(fin[n])[:230] for n in fin]))
