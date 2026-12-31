# range les mesures du mot « BandLab » : six nombres en pixels 1080 (texte écrit au corps 240, origine à gauche sur la ligne de base) et le flou
import json,glob,numpy as np,sys
sys.path.insert(0,'/tmp'); from rect import MV,rot,D
O={}
for f in sorted(glob.glob('/tmp/nomS-*.json'),key=lambda f:__import__('os').path.getmtime(f)):
    for q in json.load(open(f)):
        if q['n'] not in O or q['r']<=O[q['n']]['r']: O[q['n']]=q
def mat(q):
    I=np.array(q['M']).reshape(2,3); A=I[:,:2]; t=I[:,2]+[q['x0'],q['y0']]+.5-A@[.5,.5]; t=t+A@[60.,240.]; return np.r_[A.ravel()*1.5,t*1.5]  # x = A.(X,Y)+t, Y vers le bas depuis la ligne de base
def loc(n): # projection d'un point fixe de l'icône, pour combler les images cachées
    k='icJ' if n>300 else 'icA'; m=MV[k]['v'][n-MV[k]['a']]; R=rot(*m[3:6]); W=R@np.array([-2.3,-4.9,-.6])+np.array(m[:3]); s=D/(D-W[2]); return np.array([W[0]*s*100+540,960-W[1]*s*100])
R={}
for a,b in ((0,81),(538,586)):
    bon=[n for n in range(a,b) if n in O and O[n]['r']<.12]; M={n:mat(O[n]) for n in bon}; fl={n:O[n]['fl'] for n in bon}; out=[]
    for n in range(a,b):
        if n in M: v=M[n]
        else:
            g=max(q for q in bon if q<n); d=min(q for q in bon if q>n); u=(n-g)/(d-g); v=M[g]*(1-u)+M[d]*u; v[4:]=loc(n)+(M[g][4:]-loc(g))*(1-u)+(M[d][4:]-loc(d))*u; print(n,'comblée entre',g,d)
        # flou : lissé, sans celui de la compression (mesuré sur les titres, nets)
        w=[(fl[q],np.exp(-((q-n)/3)**2)) for q in bon if abs(q-n)<=8]; f=sum(x*y for x,y in w)/sum(y for _,y in w); out.append([round(float(z),5) for z in v[:4]]+[round(float(z),2) for z in v[4:]]+[round(1.5*max(0,f*f-.8**2)**.5,2),round(float(np.interp(f,[.87,1.05,1.4,1.47,1.55,1.62,1.78,2.02],[.955,.94,.84,.82,.77,.71,.645,.56])),3)])
    R['A' if a==0 else 'J']={'a':a,'v':out}
json.dump(R,open('/home/user/stalak/promo/hook-bandlab/assets/nom.json','w'),separators=(',',':'))
for k in 'AJ':
    v=np.array(R[k]['v']); print(k,len(v),'flou',v[::8,6]); d=np.diff(v[:,4:6],axis=0); print(np.round(d[:30],1).tolist())
