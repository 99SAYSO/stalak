import sys; sys.path.insert(0,'/tmp')
from phD import *
from locD import eul
F={int(k):np.array(v) for k,v in json.load(open('faceD2.json')).items()}; I={int(k):np.array(v) for k,v in json.load(open('icD.json')).items()}
ns=np.arange(235,283)
gz={240:.38,241:.59,242:.76,243:.89,244:.99,245:1.07,246:1.15,247:1.21,248:1.27,249:1.33,250:1.38,251:1.43,252:1.48,253:1.53,254:3.87,255:3.40,256:3.08,257:2.81,258:2.62,259:2.46,260:2.35,261:2.27,262:2.20,263:2.17}
ryk=np.interp(ns,[235,236,237,238,239,240,242,245,248,250,253,254,255,256],[-.062,-.067,-.073,-.077,-.082,-.084,-.086,-.085,-.082,-.079,-.073,-.069,-.064,-.059]); rzk=np.interp(ns,[235,236,237,238,239,241,246,256,257],[.009,.001,-.005,-.011,-.015,-.019,-.022,-.024,-.023])
G=[];pop=[]
for n in ns:
    ang=np.array([-.151,ryk[n-235],rzk[n-235]]) if n<257 else F[n][3:]
    r=R(*ang)
    if n<=239: m=F[n][:3]+r@np.array([0,0,.35-.40]); pop.append(0)
    elif n<264: m=np.array([np.interp(n,[239,263],[-.19,-.153]),np.interp(n,[239,263],[-1.996,-2.005]),gz[n]]); pop.append(0 if n<254 else {254:1.44,255:.8,256:.6,257:.41,258:.26,259:.16,260:.09,261:.05,262:.03,263:.02}[n])
    else: m=F[n][:3]+r@np.array([0,0,.35-.20]); pop.append(0)
    G.append([*m,*ang])
G=np.array(G)
def loc(n,m):
    c=G[n-235]; Rc=R(*c[3:]); Pc=c[:3]-Rc@np.array([0,0,.35]); Rm=R(*m[3:6]); q=Rc.T@Rm; return np.array([*(Rc.T@(np.array(m[:3])-Pc)-q@np.array([0,0,.083])),*eul(q)])
M=json.load(open('mouv-v3f.json')); M['calD']=dict(a=235,v=G.round(4).tolist())
for k,dep,fin,rep in (('p20',240,249,.32),('p21',248,254,.22)):
    d={int(a):np.array(b) for a,b in json.load(open(k+'.json')).items()}
    V={n:loc(n,d[n]) for n in range(dep,fin+1)}; V[dep-1]=np.array([0,0,rep,0,0,0]); e=[V[n] for n in range(dep-1,fin+1)]
    print(k); [print(dep-1+i,np.round(v,3).tolist()) for i,v in enumerate(e)]
    # suite hors de vue : on prolonge (chute accélérée)
    for j in range(1,8):
        a,b,c=e[-1],e[-2],e[-3]; w=a+(a-b)*np.array([1,1,.9,1,.6,.5]); w[1]=a[1]+(a[1]-b[1])-.14; e.append(w)
    M['pg'+k[1:]]=dict(a=dep-1,v=np.array(e).round(4).tolist())
# logo : le vide 242-250 (caché par la page) est comblé
ks=[n for n in sorted(I) if n not in (241,250)]; X=np.array([I[n] for n in ks])
kz=ks+[]; Z=[]
z={241:.15,242:.38,243:.57,244:.73,245:.87,246:.98,247:1.07,248:1.16,249:1.24,250:1.31}
for n in ns:
    v=np.array([np.interp(n,ks,X[:,i]) for i in range(6)]); 
    if n in z: v[2]=z[n]
    Z.append(v)
M['icD']=dict(a=235,v=np.array(Z).round(4).tolist()); M['popD']=dict(a=235,v=[[p]*6 for p in pop])
json.dump(M,open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json','w'))
for n in range(239,256): print(n,'groupe',np.round(G[n-235],2).tolist(),'logo',np.round(Z[n-235],2).tolist())
