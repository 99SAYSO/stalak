# cartes blanches (plan C) : bord intérieur (écran sombre / cadre blanc) et bord extérieur, relevés le long des quatre côtés
import sys; sys.path.insert(0,'/tmp'); import cv2,numpy as np,json
from scipy.ndimage import map_coordinates
from scipy.optimize import least_squares
from bord3 import rot,D
S=.883; CX,CY=-.11,-1.33; DIM=[4.71,9.26]
def proj(P): s=D/(D-P[:,2]); return np.stack([(P[:,0]*s*100+540)/1.5-.1667,(960-P[:,1]*s*100)/1.5-.1667],1)
def ecran(p,Q,s=S): return proj((np.asarray(Q,float)*s)@rot(*p[3:6]).T+np.asarray(p[:3]))
MV=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))
def img(f):
    i=cv2.imread(f); i=i if i.shape[1]==720 else cv2.resize(cv2.GaussianBlur(i,(0,0),.5),(720,1280),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(i.astype(np.float32),(0,0),.6).max(2)
U=np.linspace(-.82,.82,31); Zf=.085
def points(dim):
    w,h=dim[0]/2,dim[1]/2; L=[]
    for nom,f,n in (('g',lambda u:(-w,u*h*.96),(-1,0)),('d',lambda u:(w,u*h*.96),(1,0)),('h',lambda u:(u*w,h),(0,1)),('b',lambda u:(u*w,-h),(0,-1))): L+=[(nom,u,*f(u),*n) for u in U]
    return L
def releve(I,p,dim=DIM,s=S,av=12,ap=16):
    L=points(dim); P=np.array([[l[2],l[3],Zf] for l in L]); N=np.array([[l[4],l[5],0] for l in L]); q=ecran(p,P,s); nq=ecran(p,P+N*.05,s)-q; nq/=np.linalg.norm(nq,axis=1)[:,None]; T=np.arange(-av,ap,.25); o=np.full((len(L),2),np.nan)
    X=q[:,None]+nq[:,None]*T[None,:,None]; V=map_coordinates(I,[X[...,1],X[...,0]],order=1,mode='constant',cval=-1)
    for i,v in enumerate(V):
        if v.min()<0: continue
        k=np.where((v>200)&(np.arange(len(v))>8))[0]
        if not len(k): continue
        # sommet blanc : premier maximum local à plus de 200
        j=k[0]; e=min(len(v),j+24); jm=j+int(np.argmax(v[j:e])); vm=v[jm]; vi=np.median(v[max(0,j-16):max(1,j-6)])
        if vm<215 or vi>125: continue
        a=np.where(v[:jm+1]<(vi+vm)/2)[0]
        if not len(a) : continue
        a=a[-1]; h=(vi+vm)/2; o[i,0]=T[a]+.25*(h-v[a])/(v[a+1]-v[a]+1e-6)
        vo=v[jm:min(len(v),jm+40)].min(); 
        if vm-vo<8: continue
        b=jm+np.where(v[jm:]<(vm+vo)/2)[0]
        if len(b): b=b[0]; h=(vm+vo)/2; o[i,1]=T[b-1]+.25*(v[b-1]-h)/(v[b-1]-v[b]+1e-6)
    return L,q,nq,o
def anc(n): # pose actuelle de la carte principale (176 à 212), ramenée à l'échelle S
    a=MV['carC']; a=a['v'][min(len(a['v'])-1,n-a['a'])]; q=.86; r=S/q; x,y,z=a[0]*q+.02,a[1]*q-.065,D-(D-a[2])*q; return [x*r,y*r,D-(D-z)*r,*a[3:6]]
if __name__=='__main__':
    for n in map(int,sys.argv[1].split(',')):
        for t,f in (('lui','/tmp/rh/%04d.png'%n),('nous','%s/%04d.jpg'%(sys.argv[2],n))):
            L,q,nq,o=releve(img(f),anc(n))
            for s in 'gdhb':
                k=[i for i,l in enumerate(L) if l[0]==s]; print(n,t.ljust(5),s,'dedans',' '.join('%5.1f'%v for v in o[k[::4],0]),'| dehors',' '.join('%5.1f'%v for v in o[k[::4],1]))
