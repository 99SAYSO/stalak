import cv2,numpy as np,sys,json
sys.path.insert(0,'/tmp'); from eccB import rot,D,F
from scipy.optimize import least_squares
# rectangle blanc de l'écran du téléphone (original) : pose qui fait passer le contour sur la ligne claire
def crete(n,s=1.0):
    im=cv2.imread(f'/tmp/rh/{n:04d}.png').astype(np.float32); hsv=im.max(2)-im.min(2); g=im.min(2)
    g=cv2.GaussianBlur(g,(0,0),s); L=g-.5*(cv2.erode(g,np.ones((1,9)))+cv2.erode(g,np.ones((9,1)))) ; e=np.minimum(g-cv2.GaussianBlur(g,(0,0),3.2*s),60); e[e<3]=0; e[hsv>70]=0; e[985:1062,:488]=0; return e
def contour(w,h,r=.62,k=40):
    a,b=w/2,h/2; P=[];N=[]
    for t in np.linspace(-1,1,k): P+=[[t*(a-r),b],[t*(a-r),-b]]; N+=[[0,1],[0,-1]]
    for t in np.linspace(-1,1,2*k): P+=[[a,t*(b-r)],[-a,t*(b-r)]]; N+=[[1,0],[-1,0]]
    for sx in(1,-1):
        for sy in(1,-1):
            for t in np.linspace(.1,np.pi/2-.1,8): P+=[[sx*(a-r+r*np.cos(t)),sy*(b-r+r*np.sin(t))]]; N+=[[sx*np.cos(t),sy*np.sin(t)]]
    return np.array(P),np.array(N)
def ecran(m,P):
    Q=np.c_[P,np.zeros(len(P))]@rot(*m[3:]).T+np.array(m[:3]); return np.stack([360+F*Q[:,0]/(D-Q[:,2]),640-F*Q[:,1]/(D-Q[:,2])],1)
def mesure(n,m,w,h,larg,r=.62):
    # pour chaque point du contour, position de la crête la plus forte le long de la normale (px), et sa force
    P,N=contour(w,h,r); e=crete(n); p=ecran(m,P); q=ecran(m,P+N*.02); u=q-p; u/=np.linalg.norm(u,axis=1)[:,None]; t=np.arange(-larg,larg+.01,.5)
    X=(p[:,None,0]+u[:,None,0]*t).astype(np.float32); Y=(p[:,None,1]+u[:,None,1]*t).astype(np.float32); V=cv2.remap(e,X,Y,cv2.INTER_LINEAR); V=V*np.exp(-(t/larg)**2*.7); i=V.argmax(1); return P,N,t[i],V[np.arange(len(i)),i]
def ajuste(n,m,w,h,libre=False,larg=(26,14,7,4),r=.62):
    x=np.r_[m,w] 
    for L in larg:
        for _ in range(3):
            P,N,d,f=mesure(n,x[:6],x[6],h,L,r); ok=f>6; p0=ecran(x[:6],P); q=ecran(x[:6],P+N*.02); u=(q-p0)/np.linalg.norm(q-p0,axis=1)[:,None]; cible=p0+u*d[:,None]; po=np.sqrt(np.minimum(f,30)/30)*ok
            def g(v):
                PP,_=contour(v[6],h,r); s=((ecran(v[:6],PP)-cible)*u).sum(1)*po; return np.r_[s,([] if libre else [(v[6]-w)*1e3])]
            s=least_squares(g,x,loss='soft_l1',f_scale=max(.6,L/8)); x=s.x
    P,N,d,f=mesure(n,x[:6],x[6],h,4,r); ok=f>6; return x,np.sqrt(np.mean(np.clip(d[ok],-3,3)**2)),ok.mean()
if __name__=='__main__':
    T=json.load(open('/tmp/mouv-v3h.json'))['telB']; h=9.9*.972
    for n in (90,102,110,120,126,130,140,160):
        x,e,o=ajuste(n,T['v'][n-T['a']],9.9*.485*.98,h,True); print(n,'avant',np.round(T['v'][n-T['a']],3),'après',np.round(x,3),'écart %.2f px vu %.2f'%(e,o))
