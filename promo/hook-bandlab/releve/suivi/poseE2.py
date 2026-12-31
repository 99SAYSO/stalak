import numpy as np,json,sys; sys.path.insert(0,'/tmp'); sys.argv=['x']; exec(open('/tmp/poseE.py').read().split('mes={}')[0])
A=np.load('/tmp/bordsE.npy'); n=len(F); K=8  # corrections par image : dx dy dz rx ry rz ; communes : décalages des bords
R0=[M(f)[0] for f in F]; T0=[M(f)[1] for f in F]; noms=[b[0] for b in B]; P0=np.array([b[1] for b in B]); DD=np.array([[b[2][0],-b[2][1]] for b in B],float)
cibles=np.array([[px(R0[i],T0[i],P0[j])[0]@DD[j]+A[i,j] for j in range(len(B))] for i in range(n)])
G=['g','d','h','pg','pd']; gi=np.array([G.index(x) for x in noms]); ax=np.array([0 if abs(b[2][0]) else 1 for b in B]); sg=np.array([b[2][0] or b[2][1] for b in B],float)
kn=np.linspace(0,n-1,13); 
def dec(v):
    c=v[:13*6].reshape(13,6); C=np.stack([np.interp(np.arange(n),kn,c[:,k]) for k in range(6)],1); return C,v[13*6:]
def res(v):
    C,g=dec(v); P=P0.copy(); P[np.arange(len(P)),ax]+=sg*g[gi]; r=[]
    for i in range(n):
        R=Ro.from_euler('XYZ',C[i,3:]*.01).as_matrix()@R0[i]; q=px(R,T0[i]+C[i,:3]*.01,P); r.append((q*DD).sum(1)-cibles[i])
    r=np.array(r); r=np.where(np.isnan(r),0,r); return np.concatenate([r.ravel(),.05*C.ravel()*np.tile([1,1,.3,.5,.5,1],n),3*np.diff(dec(v)[0],axis=0,n=1).ravel()*.02,g*20])
s=least_squares(res,np.zeros(13*6+5),loss='soft_l1',f_scale=1.); C,g=dec(s.x); r=res(s.x)[:n*len(B)].reshape(n,-1); np.set_printoptions(linewidth=200,precision=2,suppress=True)
print('écart restant px',np.nanstd(r),'par bord',{k:round(float(np.sqrt(np.mean(r[:,gi==i]**2))),2) for i,k in enumerate(G)}); print('avant',np.sqrt(np.nanmean(A**2)).round(2)); print('décalages',dict(zip(G,g.round(3)))); print(C[::6])
np.save('/tmp/corrE.npy',C); json.dump(dict(zip(G,g.tolist())),open('/tmp/corrE.json','w'))
