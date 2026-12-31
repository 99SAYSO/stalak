# lamesE.py : lignes du rideau et barre rouge dans le repère du portique (pose portE)
import sys; sys.path.insert(0,'/tmp'); import numpy as np,cv2
from portE import pose,pr,F
def profil(im,f,x,zc,y0=-5.,y1=5.2,e=100,l=.2):
    Y=y1-(np.arange(int((y1-y0)*e))+.5)/e; o=0
    for dx in np.linspace(-l,l,9): p=pr(f,np.stack([np.full(Y.size,x+dx),Y,np.full(Y.size,zc)],1)).astype(np.float32); o=o+cv2.remap(im.astype(np.float32),p[None,:,0],p[None,:,1],cv2.INTER_CUBIC)[0]/9
    return Y,o
def lignes(Y,o): # minimum du vert, encadré : une ligne sombre suivie d'une ligne claire
    g=o[:,1]; L=[]
    for i in range(12,len(g)-12):
        if g[i]==g[i-10:i+11].min() and g[i]<g[i-12:i-7].mean()-35 and g[i+3:i+9].max()>g[i]+60: a,b,c=g[i-1],g[i],g[i+1]; L.append(Y[i]-.01*(.5*(a-c)/(a-2*b+c+1e-9)))
    return np.array(L)
def barre(Y,o): # haut et bas de la barre rouge
    r=o[:,2]-o[:,1]; k=np.nonzero(r>120)[0]
    if len(k)<10: return np.nan,np.nan
    return Y[k[0]],Y[k[-1]]
if __name__=='__main__':
    np.set_printoptions(precision=3,suppress=True,linewidth=220)
    for f in (314,316,318,320,326,332,338,344):
        im=cv2.imread('/tmp/rh/%04d.png'%f)
        for x in (-2.5,2.4):
            Y,o=profil(im,f,x,0.); L=lignes(Y,o); print(f,x,'lignes',L,'écarts',np.diff(L)[:6],'barre',barre(Y,o))
