import sys; sys.path.insert(0,'/tmp'); import miroir as M; from miroir import *
def hp(i,flou): i=i.astype(np.float32); g=i[...,1]*.7+i[...,2]*.3; g=cv2.GaussianBlur(g,(0,0),sigmaX=1.2,sigmaY=flou) if flou else g; return g-cv2.GaussianBlur(g,(0,0),sigmaX=9,sigmaY=9)
def charge2(n,F,haut):
    L=[]
    for f in F: p,w=pts(n,f,haut,.04); i=orig(f); L.append((n,f,p,w,hp(i,4.5),hp(i,0),i))
    return L
def cout2(q,L):
    s=0
    for n,f,p,w,A,B,i in L:
        z=reflet(w,*q); x,y=z[...,0],z[...,1]; ok=(x>2)&(x<717)&(y<1276)&(y>5)&(p[...,0]>2)&(p[...,0]<717)&(p[...,1]<1276)
        for X,Y,a,b in note_(n,f): ok&=~((y>Y-8)&(y<Y+b+8)&(x>X-8)&(x<X+a+8)); ok&=~((p[...,1]>Y-8)&(p[...,1]<Y+b+8)&(p[...,0]>X-8)&(p[...,0]<X+a+8))
        if ok.sum()<200: s+=1; continue
        c=lire(A,p)[ok]; d=lire(B,z)[ok]; col=lire(i,p)[ok].astype(int); col2=lire(i,z)[ok].astype(int); j=lambda c:(c[:,2]>120)&(c[:,1]>110)&(c[:,0]<110); m=~(j(col)|j(col2)); c,d=c[m],d[m]
        if len(c)<200: s+=1; continue
        s+=1-ncc(c[:,None],d[:,None])
    return s/len(L)
if __name__=='__main__':
    for nom,G,Y0,haut in (('H1',[('telH',[455,460,465,470])],(-7.4,-5.4),1.8),('H2',[('telH',[476,477,480,486,494])],(-8.6,-6.6),3.6),('H2g',[('telH0',[476,477,480,486,494])],(-8.6,-6.6),3.6),('H2d',[('telH1',[476,477,480,486,494])],(-8.6,-6.6),3.6),('Ig',[('telIg',[515,520,525,530,535])],(-8.6,-6.4),2.4),('Id',[('telId',[515,520,525,530,535])],(-8.6,-6.4),2.4),('K0',[('telK0',[606,612,620,632,645])],(-8.6,-6.0),2.4),('K1',[('telK1',[612,620,632,645])],(-8.6,-6.0),2.4)):
        L=sum([charge2(n,F,haut) for n,F in G],[]); best=min(((cout2((Y,b),L),Y,b) for Y in np.arange(Y0[0],Y0[1],.04) for b in np.arange(-.12,.13,.04)),key=lambda t:t[0]); z=minimize(cout2,best[1:],args=(L,),method='Nelder-Mead',options=dict(xatol=.002,fatol=1e-5,initial_simplex=[[best[1],best[2]],[best[1]+.05,best[2]],[best[1],best[2]+.03]])); b0=min(((cout2((Y,0),L),Y) for Y in np.arange(Y0[0],Y0[1],.02)),key=lambda t:t[0])
        print(nom,'avec pente : Y %.3f b %.3f corr %.3f'%(z.x[0],z.x[1],1-z.fun),'| sans pente : Y %.3f corr %.3f'%(b0[1],1-b0[0]),flush=True)
