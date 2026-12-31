import sys,json,os; sys.path.insert(0,'/tmp'); from titres_fit6 import D,cache,lignes,TXT,police,np,cv2,Image,ImageDraw
# paramètres : largeur de police, corps, x, base, graisse, interlettrage, espace entre les mots en plus
_L={}
def longueur(txt,w,g):
    if (txt,w,g) not in _L: _L[(txt,w,g)]=police(g,float(w),1000).getlength(txt)
    return _L[(txt,w,g)]
def rendu(txt,p,H,W,y0,K=4,flou=.55):
    # Pillow arrondit la largeur de police à l'entier : on dessine à l'entier du dessous, puis on étire de la fraction qui manque
    wd,corps,x,base,g,e,m=p; g=int(round(g)); wi=int(min(124,np.floor(wd))); q=wd-wi; f=police(g,float(wi),corps*K); im=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(im); px=0.; pos=[]
    for i,c in enumerate(txt):
        pos.append(px)
        if i+1<len(txt): px+=(f.getlength(c) if ' ' in txt[i:i+2] else f.getlength(txt[i:i+2])-f.getlength(txt[i+1]))+(e+(m if c==' ' else 0))*corps*K
    s=1+q*(longueur(txt.replace(' ',''),wi+1,g)/longueur(txt.replace(' ',''),wi,g)-1); X=(x-30)*K
    for c,u in zip(txt,pos):
        if c!=' ': d.text((X+u,(base-y0)*K),c,font=f,fill=255,anchor='ls')
    a=np.asarray(im,np.float32)/255
    if s!=1: a=cv2.warpAffine(a,np.float32([[s,0,X*(1-s)],[0,1,0]]),(W*K,H*K),flags=cv2.INTER_LINEAR)
    a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(a,(0,0),flou)
PAS=np.array([1.,1.,.5,.5,25,.003,.01]); LO=np.array([62,40,10,60,500,-.05,-.2]); HI=np.array([125.,330,80,470,900,.05,.3])
def fin(nom,txt,libres,G=720,S=-.02,M=0.,fig=None):
    N,Y=lignes(nom,cache(nom)); y0,y1=Y[TXT[nom].index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape
    b=Z>.5; xs=np.where(b[:,10:600].sum(0)>0)[0]+10; g,dr=xs[0]+30,xs[-1]+31; Zf=cv2.GaussianBlur(Z,(0,0),2); essais=[]; base0=D[(nom,txt)][5]
    for w in np.linspace(62.5,124.5,16):
        f=police(G,float(w),400); L_=sum((f.getlength(txt[i]) if ' ' in txt[i:i+2] else f.getlength(txt[i:i+2])-f.getlength(txt[i+1]))/400+S+(M if txt[i]==' ' else 0) for i in range(len(txt)-1)); a=f.getbbox(txt[0],anchor='ls')[0]/400; z=f.getbbox(txt[-1],anchor='ls')[2]/400; corps=(dr-g)/(L_+z-a)
        for db in (-3,1,5):
            p=(w,corps,g-a*corps,base0+db,G,S,M); essais.append((float(((cv2.GaussianBlur(rendu(txt,p,H,W,y0,2),(0,0),2)-Zf)**2).sum()),p))
    p=np.array(min(essais,key=lambda e:e[0])[1],float); L=np.array([i for i in range(7) if i<4 or i in libres]); 
    if ' ' not in txt: L=L[L!=6]
    E=np.eye(7)
    for s,it in ((1.5,8),(.6,7)):
        R=lambda p:cv2.GaussianBlur(rendu(txt,p,H,W,y0),(0,0),s).ravel(); Zf=cv2.GaussianBlur(Z,(0,0),s); z=Zf.ravel(); r=R(p)-z; c=r@r; lam=1e-3
        for _ in range(it):
            J=np.stack([(R(np.minimum(HI,p+PAS*E[i]))-R(np.maximum(LO,p-PAS*E[i]))) for i in L],1); A=J.T@J; b=J.T@r; ok=False
            for _ in range(4):
                q=p.copy(); q[L]-=2*PAS[L]*np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-6),b); q=np.clip(q,LO,HI); r2=R(q)-z; c2=r2@r2
                if c2<c: ok=True; break
                lam*=8
            if not ok: break
            fini=c-c2<c*1e-3; p,r,c=q,r2,c2; lam=max(lam/6,1e-6)
            if fini: break
    if fig: cv2.imwrite(fig,(np.stack([Zf,R(p).reshape(H,W),Zf],2)*255).clip(0,255).astype(np.uint8))
    return float(c/(z@z)),p
if __name__=='__main__':
    libres=[int(v) for v in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2] else []
    G,S,M=[float(v) for v in sys.argv[3:6]] if len(sys.argv)>5 else (720,-.02,0.)
    for q in sys.argv[1].split(','):
        nom=q.split('/')[0]
        for i,t in enumerate(TXT[nom]):
            if '/' in q and str(i)!=q.split('/')[1]: continue
            c,p=fin(nom,t,libres,G,S,M,f'/tmp/v/der/fin-{nom}-{i}.png'); print(json.dumps([nom,t,round(c,4),*[round(float(v),4 if j>4 else 2) for j,v in enumerate(p)]],ensure_ascii=False),flush=True)
