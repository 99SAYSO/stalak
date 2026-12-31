import sys; sys.path.insert(0,'/tmp'); from cadres import *
def blancG(c): # plan G : blanc un peu rosé -> blanc un peu bleu ; magenta -> bleu
    B,G,R=c[...,0],c[...,1],c[...,2]; w=np.clip((G/np.maximum(R,1)-.4)/.6,0,1)[...,None]; L=(.3*R+.5*G+.2*B)[...,None]; a=np.array([250,236,228.]); b=np.array([240,140,70.]); q=w*a+(1-w)*b; l=(q*np.array([.2,.5,.3])).sum(-1,keepdims=True); return np.clip(q*L/l,0,255)
def bleu(c): B,G,R=c[...,0],c[...,1],c[...,2]; return np.clip(np.stack([1.03*B,G+.85*(R-G),.95*G],-1),0,255)
def fait(nom,n,F,dim,off,prof,conv,haut=True):
    C,O,VU=[],[],[]
    for f in F: c,ok,vu,nt=tuile(n,f,*dim,off,prof); C.append(c); O.append(ok); VU.append(vu)
    C=np.array(C); O=np.array(O); VU=np.array(VU); BAR=[-.012,-.005,.015,.038,.079,.132,.192,.264,.339,.419,.499,.582,.667,.741,.809,.866,.921,.96,.985,1]; PT,_=tour(*dim); S=O.copy()
    if nom=='G':
        for i,f in enumerate(F):
            v=np.interp(f,np.arange(402,422)-.5,BAR); 
            if 401<=f<=421: S[i][:,np.abs(PT[:,1]-(5.05-10.1*v))<1.1]=False
    C2,fa=remplit(C,S,VU,6 if nom=='G2' else 25); C2[O]=C[O]; fa=fa|O
    # le bas, jamais visible sous la note : comme le haut, retourné
    P,N=tour(*dim); bas=N[:,1]<-.5; sym=np.array([np.argmin((P[:,0]-x)**2+(P[:,1]+y)**2) for x,y in P])
    for i in range(len(F)):
        m=~fa[i]&bas[None]; src=C2[i][:,sym]; ok=fa[i][:,sym]; m&=ok; C2[i][m]=src[m]; fa[i]|=m; C2[i]=bouche(C2[i],fa[i],None)
    T=np.concatenate(list(conv(C2)),0).round().astype(np.uint8); cv2.imwrite(ICI+'cadres/%s.png'%nom,T); cv2.imwrite('/tmp/v/cadre-%s-brut.png'%nom,np.concatenate(list(C2),0).astype(np.uint8)); print(nom,T.shape,'lignes anneau',nt,'par image',C2.shape[1],'points',C2.shape[2],'manquants avant',round(1-O[VU].mean(),3)); return dict(a=F[0],n=len(F),anneau=nt,lignes=C2.shape[1],w=dim[0],h=dim[1],r=dim[2],off=off,prof=prof)
if __name__=='__main__':
    import os; os.makedirs(ICI+'cadres',exist_ok=True); J=json.load(open(ICI+'cadres.json')) if os.path.exists(ICI+'cadres.json') else {}
    J['G']=fait('G','telG',range(400,426),(4.89,9.66,.27),.20,.24,blancG); J['G2']=fait('G2','telG2',range(426,453),(4.89,9.66,.27),.08,.76,bleu); json.dump(J,open(ICI+'cadres.json','w'))
