import sys; sys.path.insert(0,'/tmp'); from bord3 import *
# quel rapport largeur / hauteur pour le téléphone central ? position et angles pris dans la piste, taille et décalage libres
for nom,Hs,ns,cap in(('telG',10.4,(405,410,414,418),True),('telG2',10.4,(432,436,440,445,450),True),('telH',10.6,(456,462,468,478,483,488,494),False)):
    T=MV[nom]
    for n in ns:
        I=Im(n); m=np.array(T['v'][n-T['a']]); best=(-1,)
        for r in np.arange(.475,.545,.005):
            P,N=contour(Hs*r,Hs,Hs*.075); p,s=ajuste(I,m,P,N,(0,1,2),(.05,.05,.15),caption=cap,maxi=60); best=max(best,(s,round(float(r),3),np.round(p[:3]-m[:3],2).tolist()))
        print(nom,n,'rapport',best[1],'force',round(best[0],1),'décalage',best[2],flush=True)
