# le reflet = même scène, affaiblie, avant le passage à l'écran (courbe filmique) ? test avec un seul facteur
import numpy as np; from scipy.optimize import least_squares
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
AI=np.array([[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]]); AO=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
def R(v): return (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081)
def Ri(y): # inverse, racine positive
    y=np.clip(y,0,.985); a=1-.983729*y; b=.0245786-.432951*y; c=-.000090537-.238081*y; return (-b+np.sqrt(np.maximum(b*b-4*a*c,0)))/(2*a)
def aces(x): return np.clip(R(x@AI.T)@AO.T,0,1)
def acesi(c): return Ri(c@np.linalg.inv(AO).T)@np.linalg.inv(AI).T
I=np.array([[20,14,21],[197,5,16],[133,123,132],[48,150,229],[47,224,125],[16,9,13]])/255.; O=np.array([[19,9,12],[98,2,7],[51,40,46],[28,65,159],[28,120,57],[16,5,5]])/255.; w=np.array([2,2,2,1,1,1.])
X=acesi(lin(I)); np.set_printoptions(precision=3,suppress=True,linewidth=160); print('scène',X)
def f(v): return enc(aces(v[0]*X+np.array(v[1:4])))
s=least_squares(lambda v: ((f(v)-O)*w[:,None]*255).ravel(),[.4,.0,.0,.0]); print('ACES, un facteur',s.x); print((f(s.x)*255-O*255).round(1))
def g(v): return enc(aces(X*np.array(v[:3])+np.array(v[3:6])))
s=least_squares(lambda v: ((g(v)-O)*w[:,None]*255).ravel(),[.4,.4,.4,0,0,0]); print('ACES, un facteur par couleur',s.x); print((g(s.x)*255-O*255).round(1))
# courbe par canal sans matrices, puis reinhard / agx simplifié
for nom,T,Ti in (('courbe seule',R,Ri),('reinhard',lambda x: x/(1+x),lambda y: y/(1-np.clip(y,0,.98)))):
    Y=Ti(lin(I)); h=lambda v: enc(np.clip(T(np.maximum(v[0]*Y+np.array(v[1:4]),0)),0,1)); s=least_squares(lambda v: ((h(v)-O)*w[:,None]*255).ravel(),[.4,0,0,0]); print(nom,s.x); print((h(s.x)*255-O*255).round(1))
