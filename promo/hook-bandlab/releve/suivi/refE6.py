# refE6.py : formule du reflet du plan E avec un terme pour les gris (les blancs et les gris se reflètent neutres, le bleu reste bleu)
import numpy as np; from scipy.optimize import least_squares
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
I=np.array([[20,14,21],[197,5,16],[133,123,132],[48,150,229],[47,224,125],[49,49,61],[16,9,13]])/255.; O=np.array([[19,9,12],[98,2,7],[51,40,46],[28,65,159],[28,120,57],[27,19,24],[16,5,5]])/255.; w=np.array([2,2,2.5,1,1,.6,1.])
L=lin(I); Wh=lin(np.array([233,229,235])/255.)**1.96; r0=lin(np.array([60,53,52])/255.)
def g(v,x): b=np.abs(v[:3])*.01; p=v[3]; M=v[4:13].reshape(3,3); q=np.clip(x,0,1)**p; return b+q@M.T+q.min(-1,keepdims=True)*v[13:16]
def res(v):
    a=((enc(np.clip(g(v,L),0,1))-O)*w[:,None]*255).ravel(); b=np.abs(v[:3])*.01; M=v[4:13].reshape(3,3); x=lin(np.array([233,229,235])/255.)**v[3]; y=M@x+x.min()*v[13:16]; k=((r0-b)@y)/(y@y); d=(enc(np.clip(b+k*y,0,1))-enc(r0))*255*1.5
    return np.concatenate([a,d,.4*(v[4:13]-np.array([.3728,.008,.0067,-.0067,.3431,.0318,-.0035,.0238,.506]))*6,.3*v[13:16]])
s=least_squares(res,[.678,.282,.317,1.96,.3728,.008,.0067,-.0067,.3431,.0318,-.0035,.0238,.506,0,0,-.2]); v=s.x; print(v.round(4)); print((enc(np.clip(g(v,L),0,1))*255-O*255).round(1)); b=np.abs(v[:3])*.01; x=lin(np.array([233,229,235])/255.)**v[3]; y=v[4:13].reshape(3,3)@x+x.min()*v[13:16]; print('blanc plein',(enc(np.clip(b+y,0,1))*255).round(), 'part au plus fort de la petite barre',round(float(((r0-b)@y)/(y@y)),3))
print('--- puissance 1.96 imposée, part de la petite barre imposée')
for kb in (.095,.105,.12):
    def res2(v):
        v=np.concatenate([v[:3],[1.96],v[3:]]); a=((enc(np.clip(g(v,L),0,1))-O)*w[:,None]*255).ravel(); b=np.abs(v[:3])*.01; x=lin(np.array([233,229,235])/255.)**1.96; y=v[4:13].reshape(3,3)@x+x.min()*v[13:16]; d=(enc(np.clip(b+kb*y,0,1))-enc(r0))*255*1.; return np.concatenate([a,d,.4*(v[4:13]-np.array([.3728,.008,.0067,-.0067,.3431,.0318,-.0035,.0238,.506]))*6,.3*v[13:16]])
    s=least_squares(res2,[.678,.282,.317,.3728,.008,.0067,-.0067,.3431,.0318,-.0035,.0238,.506,0,0,-.2]); u=np.concatenate([s.x[:3],[1.96],s.x[3:]]); b=np.abs(u[:3])*.01; x=lin(np.array([233,229,235])/255.)**1.96; y=u[4:13].reshape(3,3)@x+x.min()*u[13:16]
    print(kb,'base',b.round(5),'M',u[4:13].round(4).tolist(),'gris',u[13:16].round(4).tolist()); print((enc(np.clip(g(u,L),0,1))*255-O*255).round(1).tolist(),'barre',(enc(np.clip(b+kb*y,0,1))*255).round())
