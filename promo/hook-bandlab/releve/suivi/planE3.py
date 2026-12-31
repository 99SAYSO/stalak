import sys; sys.path.insert(0,'/tmp')
from icD import *
def dq(q,x0=(0,2.5,0,-.15,0,0)): return least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
S=(8,4,2)
which=sys.argv[1]
if which=='ic':
    regle(2.45,2.45,50,50,1.0); q=[[283,389],[443,392.5],[439,541.5],[279,540]]; m=dq(q); print('icone 326',np.round(m,3),round(float(np.abs(np.array(pts(m,phD.C)).T-np.array(q)).max()),2))
    a,T=suit(326,m,range(326,345),ec=S,k=(.6,20,20),imprime=False); b,_=suit(326,m,range(326,282,-1),T,ec=S,k=(.6,20,20),imprime=False); d={**a,**b}
    # controle
    for n in sorted(d): v,ok=lire(n,d[n],2); print(n,np.round(d[n],3).tolist(),'ecart',round(float(np.median(np.abs(v-T[2])[ok])),1),np.round(np.array(pts(d[n],phD.C)).T).astype(int).tolist()) if n%3==0 or 311<n<320 else None
    json.dump({n:d[n].tolist() for n in sorted(d)},open('icE.json','w'))
else:
    # enseigne : rectangle avec marge, on masque l'icône et le bas
    regle(7.72,1.62,90,40,1.0); q=[[109,406],[618.5,417],[615,520.5],[109,513.5]]; m=dq(q); print('enseigne 326',np.round(m,3),round(float(np.abs(np.array(pts(m,phD.C)).T-np.array(q)).max()),2))
    gx,gy=np.meshgrid(np.linspace(-7.72/2-.35,7.72/2+.35,110),np.linspace(1.62/2+.35,-1.62/2+.02,36)); phD.P=np.c_[gx.ravel(),gy.ravel(),0*gx.ravel()]
    po=lambda P:(~(np.abs(P[:,0]+.05)<1.5)).astype(float)
    a,T=suit(326,m,range(326,345),ec=S,k=(.6,40,20),poids=po,imprime=False); b,_=suit(326,m,range(326,282,-1),T,ec=S,k=(.6,40,20),poids=po,imprime=False); d={**a,**b}
    for n in sorted(d): v,ok=lire(n,d[n],2); print(n,np.round(d[n],3).tolist(),'ecart',round(float(np.median(np.abs(v-T[2])[ok])),1),np.round(np.array(pts(d[n],phD.C)).T).astype(int).tolist()) if n%3==0 or 311<n<320 else None
    json.dump({n:d[n].tolist() for n in sorted(d)},open('ensE.json','w'))
