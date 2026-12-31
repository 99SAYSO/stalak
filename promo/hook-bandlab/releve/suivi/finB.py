# met à jour mouv.json : téléphone et icône du plan B jusqu'à l'image 162, rotations lissées
import json,numpy as np
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d as gf
from scipy.spatial.transform import Rotation as Ro
P='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'
O=json.load(open('quads.json')); M=json.load(open('mouv.json')); T={int(k):v for k,v in json.load(open('telB2.json')).items()}
f=640/np.tan(np.radians(19)); D=9.6/np.tan(np.radians(19))
def quad(p,w,h):
    ob=np.array([[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]]); c=ob@Ro.from_euler('XYZ',p[3:]).as_matrix().T+p[:3]; z=D-c[:,2]; return np.c_[360+f*c[:,0]/z,640-f*c[:,1]/z]
def ajuste(q,w,h,p0,rot,pr):  # position libre, rotation tenue près de rot
    return least_squares(lambda x: np.r_[(quad(x,w,h)-q).ravel(),pr*(x[3:]-rot)],p0).x
g=np.arange(81,163)
# téléphone : rotations lissées, puis position recalée sur les coins
V=np.array(M['telB']['v'])[:127-81]; k=[*range(81,127),*sorted(T)]; A=np.vstack([V,[T[n] for n in sorted(T)]]); W=np.array([np.interp(g,k,A[:,i]) for i in range(6)]).T
for i,sg in ((3,8),(4,3),(5,3)): W[:,i]=gf(W[:,i],sg,mode="nearest")
q0={n:quad(np.interp([0],[0],[0]) if False else np.array([np.interp(n,k,A[:,i]) for i in range(6)]),4.8,9.9) for n in g}
E=np.array([ajuste(q0[n],4.8,9.9,W[n-81],W[n-81,3:],np.array([400,400,60])) for n in g])
for i in range(6): E[:,i]=gf(E[:,i],1.3,mode='nearest')
print('téléphone : écart coins',np.round(np.mean([np.linalg.norm(quad(E[n-81],4.8,9.9)-q0[n],axis=1).mean() for n in g]),2)); M['telB']=dict(a=81,v=E.round(4).tolist())
# icône : décalages mesurés sur le logo (x=155) et sur le coin droit (x=286)
dG={126:(0,0),127:(-3,-1),129:(-14,-2),131:(-22,-4),133:(-29,-3),135:(-35,-3),139:(-42,-5),143:(-46,-8),151:(-52,-12),157:(-56,-10),162:(-58,-11)}
dD={126:(0,0),127:(-3,-1),129:(-17,-3),131:(-32,-3),133:(-39,0),135:(-44,-1),139:(-46,-4),145:(-47,-9),151:(-48,-10),157:(-46,-5),162:(-45,-2)}
I=lambda d,n,j: np.interp(n,sorted(d),[d[m][j] for m in sorted(d)])
v=np.array(M['icB']['v'])[:46]; 
for i in (3,4,5): v[:,i]=gf(np.array(M['icB']['v'])[:46,i],4,mode='nearest')
Q=[quad(np.array(M['icB']['v'])[n-81],4.9,4.9) for n in range(81,127)]
for n in range(127,163):
    q=Q[45].copy()
    for c in q:
        u=(c[0]-155)/131; c+=np.array([I(dG,n,j)+(I(dD,n,j)-I(dG,n,j))*u for j in (0,1)])
    Q.append(q)
R=np.vstack([v[:,3:],np.repeat(v[-1:,3:],36,0)]); E=np.array([ajuste(Q[n-81],4.9,4.9,np.r_[M['icB']['v'][min(n,126)-81][:3],R[n-81]],R[n-81],np.array([150,120 if n<127 else 40,60])) for n in g])
for i in range(6): E[:,i]=gf(E[:,i],1.3,mode='nearest')
print('icône : écart coins',np.round(np.mean([np.linalg.norm(quad(E[n-81],4.9,4.9)-Q[n-81],axis=1).mean() for n in g]),2)); M['icB']=dict(a=81,v=E.round(4).tolist())
json.dump(M,open(P,'w'))
for n in (81,90,100,110,120,126,130,135,140,150,162): print(n,'tel',np.round(M['telB']['v'][n-81],2),'ic',np.round(M['icB']['v'][n-81],2))
