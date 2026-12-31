import sys,json; sys.path.insert(0,'/tmp'); from titres_fit2 import *
ECH=np.array([20,1.5,1.5,.002,1,1.])
def fin(nom,txt):
    N,Y=lignes(nom,net(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape
    wght,wdth,corps,esp,x,base=D[(nom,txt)]; p=np.array([715,np.clip(wdth,63,124),corps,-.006,x,base])/ECH
    lo=np.array([500,62,40,-.04,20,60])/ECH; hi=np.array([900,125,330,.03,80,460])/ECH
    for flou in (5,2,.7):
        Zf=cv2.GaussianBlur(Z,(0,0),flou)
        def res(p):
            q=p*ECH; return (cv2.GaussianBlur(rendu(txt,q[0],q[1],q[2],q[3],q[4]-30,q[5],H,W,y0),(0,0),flou)-Zf).ravel()
        def J(p): return np.stack([(res(np.minimum(hi,p+np.eye(6)[i]*.4))-res(np.maximum(lo,p-np.eye(6)[i]*.4)))/.8 for i in range(6)],1)
        r=least_squares(res,np.clip(p,lo+1e-3,hi-1e-3),jac=J,bounds=(lo,hi),max_nfev=9,x_scale=1.); p=r.x
    q=p*ECH; return float((r.fun**2).sum()/(Zf**2).sum()),q,r.fun.reshape(H,W)+Zf,Zf
if __name__=='__main__':
    for nom in sys.argv[1].split(','):
        for i,t in enumerate(TXT[nom]):
            if (nom,t) not in D: print(nom,t,'pas de départ'); continue
            c,q,R,Z=fin(nom,t); print(json.dumps([nom,t,round(c,4),*[round(float(v),4 if j==3 else 2) for j,v in enumerate(q)]],ensure_ascii=False),flush=True)
            cv2.imwrite(f'/tmp/v/der/fin-{nom}-{i}.png',(np.stack([Z,R,Z],2)*255).clip(0,255).astype(np.uint8))
