import sys; sys.path.insert(0,'/tmp'); from ligneB import *
G=np.load('/tmp/telB-neuf.npy'); a=81
def clair(n): im=cv2.imread(f'/tmp/rh/{n:04d}.png').max(2).astype(np.float32); return cv2.GaussianBlur(im,(0,0),1)
def rect(w,h,r,k=14):
    P,N=contour(w,h,r,k); return P,N
def ec3(m,Q): Q=Q@rot(*m[3:]).T+np.array(m[:3]); return np.stack([360+F*Q[:,0]/(D-Q[:,2]),640-F*Q[:,1]/(D-Q[:,2])],1)
def points(p,n,k): # p = x0,y1,pas,z0,wt,ht
    P,N=rect(p[4],p[5],.24*p[5]); c=np.array([p[0],p[1]-k*p[2],p[3]]); return np.c_[P,0*P[:,0]]+c,np.c_[N,0*N[:,0]]
def obs(p,n,k,L):
    m=G[n-a]; Q,N=points(p,n,k); q0=ec3(m,Q); u=ec3(m,Q+N*.02)-q0; u/=np.linalg.norm(u,axis=1)[:,None]; t=np.arange(-L,L+.01,.5); V=cv2.remap(clair(n),(q0[:,None,0]+u[:,None,0]*t).astype(np.float32),(q0[:,None,1]+u[:,None,1]*t).astype(np.float32),cv2.INTER_LINEAR)
    g=-np.gradient(V,axis=1)*np.exp(-(t/L)**2*.7); i=g.argmax(1); f=g[np.arange(len(i)),i]; return q0+u*t[i][:,None],u,np.where(f>8,1.,0.)
F1=[(n,k) for n in (112,114,116,118) for k in range(4)]+[(n,k) for n in (120,121,122) for k in range(4)]; F2=[(n,k) for n in (131,132,133) for k in range(5)]+[(n,k) for n in (136,139,142) for k in (0,1,2)]
def cale(p,J,tours=(14,8,5,3,3)):
    for L in tours:
        O=[(n,k,*obs(p,n,k,L)) for n,k in J]
        f=lambda v:np.concatenate([((ec3(G[n-a],points(v,n,k)[0])-c)*u).sum(1)*w for n,k,c,u,w in O])
        r=least_squares(f,p,loss='soft_l1',f_scale=1.); p=r.x
    e=np.concatenate([((ec3(G[n-a],points(p,n,k)[0])-c)*u).sum(1)[w>0] for n,k,c,u,w in O]); return p,np.sqrt(np.median(e**2)),O
if __name__=='__main__':
    p0=[0,2.344,1.392,.3,4.5,1.12]
    for nom,J in (('images 112 à 122',F1),('images 131 à 142',F2),('toutes',F1+F2)):
        p,e,O=cale(p0,J); print(nom,'x0 %.3f y1 %.3f pas %.3f z0 %.3f largeur %.3f hauteur %.3f'%tuple(p),'écart médian %.2f px'%e)
