import sys; sys.path.insert(0,'/tmp')
import phD
from icD import *
H=9.0; W0=H*.485; regle(W0,H)
def ligne(m,a,b,q): # écart des points mesurés à la droite projetée
    A,B=np.array(pts(m,np.array([a,b]))).T; u=(B-A)/np.linalg.norm(B-A); n=np.array([-u[1],u[0]]); return [(np.array(p)-A)@n for p in q]
w,h=W0/2,H/2; BO=dict(haut=([-w,h,0],[w,h,0]),bas=([-w,-h,0],[w,-h,0]),g=([-w,-h,0],[-w,h,0]),d=([w,-h,0],[w,h,0]))
def ajuste(C,x0,reg=(0,0,0,.6,.6,.6),centre=None):
    c=np.array(centre if centre is not None else x0,float)
    f0=lambda m:np.r_[sum([ligne(m,*BO[k],q) for k,q in C.items() if k in BO],[]),sum([ligne(m,[-w,yb,0],[w,yb,0],q) for (yb,q) in C.get('rang',[])],[]),np.array(reg)*(m-c)]
    r=least_squares(f0,x0); return r.x,r.fun
if __name__=='__main__':
    m,e=ajuste(dict(haut=[(565,466),(640,471.5),(715,477)],g=[(540,485),(537,512)],d=[(705,885),(702,910),(699,935)],bas=[(619.5,951.8),(645,958.5),(670,965)]),[4.9,-1.25,-6.5,0,-.4,-.1]); print('droite 497',np.round(m,3),np.round(e,1)); print(np.round(np.array(pts(m,phD.C)).T).tolist())
    # rangée de boutons : hauteur sur le téléphone
    best=min((abs(np.array(ligne(m,[-w,y,0],[w,y,0],[(582,905),(633,917.5),(683.6,930)]))).sum(),y) for y in np.linspace(-4.4,-3.2,121)); print('rangee',best)
    m5,e=ajuste(dict(haut=[(555,461),(635,465.5),(715,470)],g=[(526.5,487)],rang=[(best[1],[(635,958),(670,966.5),(705,975)])]),[4.75,-1.4,-4.1,0,-.4,-.08]); print('droite 525',np.round(m5,3),np.round(e,1)); print(np.round(np.array(pts(m5,phD.C)).T).tolist())
    g5,e=ajuste(dict(haut=[(0,447.5),(100,444.2),(200,441)],d=[(227.5,480)],g=[(8,910),(9.3,930),(10.5,950)],bas=[(40,985.5),(74,981.2),(108,977)]),[-4.05,-1.18,-3.7,0,.4,.06]); print('gauche 525',np.round(g5,3),np.round(e,1)); print(np.round(np.array(pts(g5,phD.C)).T).tolist())
