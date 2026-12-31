import sys; sys.path.insert(0,'/tmp'); from ajT import *
W,H,R=4.37,9.0,.5; C=np.array([[-W/2,H/2],[W/2,H/2],[W/2,-H/2],[-W/2,-H/2]])
K0=np.array([[-49,456.8],[215,436.5],[286.6,938.6],[40.3,981.2]])
m0=least_squares(lambda m:(px(m,C)-K0).ravel(),[-3.8,-1,-4,-.1,.1,.1]).x; print('K0 612 coins',np.round(m0,3),np.round(px(m0,C)-K0,1).tolist())
C1=np.array([[512.8,447.1],[439.1,941.7]]); Lh=[(544.4,450.4),(720,468.9)]; Lb=[(463,947.4),(651.9,992.6)]
def r1(m):
    q=px(m,C); d=lambda p,a,b:((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/np.hypot(b[0]-a[0],b[1]-a[1]); return [*(q[0]-C1[0]),*(q[3]-C1[1]),d(q[1],*Lh),d(q[2],*Lb)]
m1=least_squares(r1,[3.8,-1,-4,-.1,-.1,-.1]).x; print('K1 612 coins',np.round(m1,3),np.round(r1(m1),1).tolist())
def masqueK(S): x,y=S[:,0],S[:,1]; return ((x>148)&(x<572)&(y>498)&(y<918))|(x<2)|(x>717)|(y>968)&(y<1030)&(x>60)&(x<660)&False
def suis(m0,n0,ns,vit=.7):
    m=m0.copy(); p=None; L={}
    for f in ns:
        q=m if p is None else m+vit*(m-p); a,r,n=ajuste(g(f),q,(W,H,R),mode='trait',ports=(9,6,4,3,2),seuil=9,masque=masqueK,rappel=q,poids=(1,1,.5,14,14,14)); p=m.copy(); 
        if np.isfinite(r) and n>14: m=a
        L[f]=(m.copy(),r,n)
    return L
if __name__=='__main__':
    O={}
    for nom,m in (('K0',m0),('K1',m1)):
        a=ajuste(g(612),m,(W,H,R),mode='trait',ports=(9,6,4,3,2),seuil=9,masque=masqueK,rappel=m,poids=(1,1,.5,14,14,14)); print(nom,'ajusté',np.round(a[0],3),a[1:])
        A=suis(a[0],612,range(612,649)); B=suis(a[0],612,range(612,592 if nom=='K0' else 594,-1)); O[nom]={**B,**A}
        for f in sorted(O[nom]): print(nom,f,np.round(O[nom][f][0],3).tolist(),round(float(O[nom][f][1]),2),O[nom][f][2]) if f%3==0 or f<604 else None
    json.dump({n:{int(f):[*v[0].tolist(),float(v[1]),int(v[2])] for f,v in L.items()} for n,L in O.items()},open('/tmp/ajK.json','w'))
