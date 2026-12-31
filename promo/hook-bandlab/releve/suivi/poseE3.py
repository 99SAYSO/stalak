# poseE3.py : même ajustement, sans toucher à l'inclinaison (elle est donnée par la fuite du dessous de la poutre) ; chaque poteau a sa petite pente propre
import numpy as np,json,sys; sys.path.insert(0,'/tmp'); exec(open('/tmp/poseE.py').read().split('mes={}')[0])
A=np.load('/tmp/bordsE.npy'); n=len(F); R0=[M(f)[0] for f in F]; T0=[M(f)[1] for f in F]; noms=[b[0] for b in B]; P0=np.array([b[1] for b in B]); DD=np.array([[b[2][0],-b[2][1]] for b in B],float)
cibles=np.array([[px(R0[i],T0[i],P0[j])[0]@DD[j]+A[i,j] for j in range(len(B))] for i in range(n)]); G=['g','d','h','pg','pd']; gi=np.array([G.index(x) for x in noms]); ax=np.array([0 if abs(b[2][0]) else 1 for b in B]); sg=np.array([b[2][0] or b[2][1] for b in B],float); kn=np.linspace(0,n-1,13); K=[0,1,2,4,5]; hp=P0[:,1]-2.7
def dec(v):
    c=v[:65].reshape(13,5); C=np.zeros((n,6)); 
    for j,k in enumerate(K): C[:,k]=np.interp(np.arange(n),kn,c[:,j])
    return C,v[65:70],v[70:72]
def res(v,brut=False):
    C,g,te=dec(v); P=P0.copy(); P[np.arange(len(P)),ax]+=sg*g[gi]; P[:,0]+=np.where(gi==3,te[0]*hp,0)+np.where(gi==4,te[1]*hp,0); r=[]
    for i in range(n): R=Ro.from_euler('XYZ',C[i,3:]*.01).as_matrix()@R0[i]; r.append((px(R,T0[i]+C[i,:3]*.01,P)*DD).sum(1)-cibles[i])
    r=np.array(r); r=np.where(np.isnan(r),0,r)
    return r if brut else np.concatenate([r.ravel(),.05*C.ravel()*np.tile([1,1,.3,.5,.5,1],n),.06*np.diff(C,axis=0).ravel(),g*20,te*60])
s=least_squares(res,np.zeros(72),loss='soft_l1',f_scale=1.); C,g,te=dec(s.x); r=res(s.x,True); np.set_printoptions(linewidth=200,precision=2,suppress=True)
print('écart px',r.std().round(2),{k:round(float(np.sqrt(np.mean(r[:,gi==i]**2))),2) for i,k in enumerate(G)}); print('décalages',dict(zip(G,g.round(3))),'pentes',te.round(4)); print(C[::8]); np.save('/tmp/corrE.npy',C)
json.dump(dict(pg=float(te[0]),pd=float(te[1])),open('/tmp/penteE.json','w'))
