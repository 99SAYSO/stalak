import sys,json; sys.path.insert(0,'/tmp'); from titres_fit2 import *
G,S=720,-.01
ECH=np.array([1.5,1.5,1,1.])
def fin(nom,txt,dep):
    N,Y=lignes(nom,net(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; best=None
    # la largeur du texte est connue (bords à 50 %) : corps = f(largeur) ; on balaie la largeur de police, puis on affine
    xs=np.where((Z[:,10:600]>.5).sum(0)>0)[0]+10; g,d=xs[0],xs[-1]+1
    lo=np.array([62,40,0,60])/ECH; hi=np.array([125,330,60,460])/ECH
    for dw in dep:
        w=float(np.clip(dw,62.5,124.5)); f=police(G,w,400); L_=sum((f.getlength(txt[i:i+2])-f.getlength(txt[i+1]))/400+S for i in range(len(txt)-1)); a=f.getbbox(txt[0],anchor='ls')[0]/400; z=f.getbbox(txt[-1],anchor='ls')[2]/400
        corps=(d-g)/(L_+z-a); cap=.686*corps; ys=np.where((Z[:,10:600]>.5).sum(1)>2)[0]
        p=np.array([w,corps,g-a*corps,y0+ys[0]+cap])/ECH
        for flou in (4,1.6,.6):
            Zf=cv2.GaussianBlur(Z,(0,0),flou)
            def res(p):
                q=p*ECH; return (cv2.GaussianBlur(rendu(txt,G,q[0],q[1],S,q[2],q[3],H,W,y0),(0,0),flou)-Zf).ravel()
            def J(p): return np.stack([(res(np.minimum(hi,p+np.eye(4)[i]*.35))-res(np.maximum(lo,p-np.eye(4)[i]*.35)))/.7 for i in range(4)],1)
            r=least_squares(res,np.clip(p,lo+1e-3,hi-1e-3),jac=J,bounds=(lo,hi),max_nfev=8); p=r.x
        c=float((r.fun**2).sum()/(Zf**2).sum())
        if best is None or c<best[0]: best=(c,p*ECH,r.fun.reshape(H,W)+Zf,Zf)
    return best
if __name__=='__main__':
    for nom in sys.argv[1].split(','):
        for i,t in enumerate(TXT[nom]):
            w=D.get((nom,t),[0,80])[1]; c,q,R,Z=fin(nom,t,(w,w+8)); print(json.dumps([nom,t,round(c,4),*[round(float(v),2) for v in q[:2]],round(float(q[2]+30),2),round(float(q[3]),2)],ensure_ascii=False),flush=True)
            cv2.imwrite(f'/tmp/v/der/fin-{nom}-{i}.png',(np.stack([Z,R,Z],2)*255).clip(0,255).astype(np.uint8))
