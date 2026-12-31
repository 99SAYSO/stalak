import sys; sys.path.insert(0,'/tmp'); from bordC import *
def carte(im):
    g=cv2.GaussianBlur(im,(0,0),.8).astype(np.float32).max(2); gm=cv2.GaussianBlur(im,(0,0),.8).astype(np.float32).min(2); D_,G_=[],[]
    for y in range(480,960,8):
        c=cherche(g[y,:716][::-1],140)
        if c is None: continue
        xd=715-c; D_.append((y,xd)); v=gm[y,:int(xd)-60][::-1]; k=np.nonzero(v>185)[0]
        if len(k): G_.append((y,int(xd)-61-k[0]+.5))
    return ligne(D_),ligne(G_)
if __name__=='__main__':
    d=sys.argv[2] if len(sys.argv)>2 else '/tmp/im3'
    for n in map(int,sys.argv[1].split(',')):
        L=[]
        for f in (f'/tmp/rh/{n:04d}.png',f'{d}/{n:04d}.jpg'):
            im=cv2.imread(f); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); d_,g_=carte(im); g=cv2.GaussianBlur(im,(0,0),.8).astype(np.float32).max(2)
            # haut et bas intérieurs, près du bord droit
            H=ligne([(x,410+c) for x in range(590,640,4) if (c:=cherche(g[410:620,x],140)) is not None]); B=ligne([(x,1199-c) for x in range(400,560,6) if (c:=cherche(g[900:1200,x][::-1],140)) is not None])
            v=lambda A,t:np.polyval(A,t) if A is not None else np.nan; L.append([v(g_,550),v(g_,900),v(d_,550),v(d_,900),v(H,600),v(B,450),v(B,540)])
        o,p=np.array(L); print(n,'original',np.round(o,1),'écart',np.round(p-o,1),'largeur',np.round([o[2]-o[0],p[2]-p[0]],1))
