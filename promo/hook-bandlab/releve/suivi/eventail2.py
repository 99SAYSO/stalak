import sys; sys.path.insert(0,'/tmp'); from eventail import *
F2=[[-4.65,-1.35,.506,-.6],[-2.62,-.13,.266,-.3],[-.09,.18,-.012,.1],[2.48,-.36,-.28,.45],[4.64,-1.37,-.556,.8]]
def un2(a):
    n,c,e0,i=a; I=Im(n,2.0,False); A,B=np.array(F2[2]),np.array(F2[c])
    # une seule inconnue par image pour le chemin (e), plus de petits écarts libres
    def pose(v): x,y,q,z=A+(B-A)*v[0]; return np.array([cx+x+v[1],cy+y+v[2],z+v[4],-.31,0,q+v[3]])
    def f(v): return -sc(I,pose(v),[])[0]+float(((np.array(v[1:])/np.array([.12,.08,.03,.3]))**2).sum())
    v0=np.array([e0,0,0,0,0]); r=minimize(f,v0,method='Nelder-Mead',options=dict(initial_simplex=v0+np.vstack([np.zeros(5),np.diag([.06,.05,.04,.015,.1])]),maxiter=300,xatol=1e-3,fatol=.02)); return n,c,r.fun,r.x.tolist()
if __name__=='__main__':
    J=[(n,3,e,0) for n in(218,219,220,221,222) for e in(.1,.25,.4,.55,.7,.85,.95)]+[(n,4,e,0) for n in(225,226,227,228,229,230) for e in(.1,.25,.4,.55,.7,.85,.95)]
    with Pool(4) as P: R=P.map(un2,J)
    out=lambda x:1-(1-x)**3
    for n,c in sorted({(r[0],r[1]) for r in R}):
        b=min((r for r in R if r[0]==n and r[1]==c),key=lambda r:r[2]); print(n,'carte',c,'avance',round(b[3][0],3),'écarts',np.round(b[3][1:],3).tolist(),'force',round(-b[2]),flush=True)
