import numpy as np; from scipy.optimize import least_squares
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
I=np.array([[20,14,21],[197,5,16],[133,123,132],[48,150,229],[47,224,125],[49,49,61],[16,9,13]])/255.; O=np.array([[19,9,12],[98,2,7],[51,40,46],[28,65,159],[28,120,57],[27,19,24],[16,5,5]])/255.; w=np.array([2,2,2,1,1,.6,1.])
L=lin(I)
def f(v): b=np.abs(v[:3])*.01; p=v[3]; M=np.diag(v[4:7])+v[7]*(1-np.eye(3)); return enc(np.clip(b+(np.clip(L,0,1)**p)@M.T,0,1))
s=least_squares(lambda v: ((f(v)-O)*w[:,None]*255).ravel(),[.5,.2,.3,1.4,.25,.25,.4,-.02]); print('commun',s.x.round(4)); print((f(s.x)*255).round(1)); print((f(s.x)*255-O*255).round(1))
def g(v): b=np.abs(v[:3])*.01; p=v[3]; M=v[4:13].reshape(3,3); return enc(np.clip(b+(np.clip(L,0,1)**p)@M.T,0,1))
s2=least_squares(lambda v: np.concatenate([((g(v)-O)*w[:,None]*255).ravel(),.3*(v[4:13]-np.diag([.25,.25,.4]).ravel())*3]),[.5,.2,.3,1.4,.25,0,0,0,.25,0,0,0,.4]); print('matrice',s2.x.round(4)); print((g(s2.x)*255-O*255).round(1))
