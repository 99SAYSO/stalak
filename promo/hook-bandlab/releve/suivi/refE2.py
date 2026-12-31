# refE2.py : le même sol, mais attaché au portique (c'est la caméra qui bouge) : y = a + b z + c x dans le repère du portique
import sys; sys.path.insert(0,'/tmp'); from refE import *
def plan(f,q): # plan local -> monde (n, d)
    R,t=pose(f); n=np.array([-q[2],1,-q[1]]); n=n/np.linalg.norm(n); p=np.array([0,q[0],0]); N=R@n; return N,float(N@(R@p+t))
def refl2(W,N,d): return W-2*((W@N)-d)[:,None]*N
def sc(q,f):
    N,d=plan(f,q); p=proj(refl2(WW[f],N,d)).astype(np.float32); ok=(p[:,1]>1096)&(p[:,1]<1276)&(p[:,0]>2)&(p[:,0]<717)
    if ok.sum()<300: return 0
    b=cv2.remap(B[f],p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0][ok]; a=A[f][ok]; a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-6))
if __name__=='__main__':
    tot=lambda q: -np.mean([sc(q,f) for f in FF]); best=(9,)
    for a in np.arange(-5.0,-4.5,.05):
        for b in np.arange(-.1,.25,.05):
            for c in (-.02,0,.02): v=tot((a,b,c)); best=min(best,(v,a,b,c))
    print('grille',best); x0=np.array(best[1:]); r=minimize(tot,x0,method='Nelder-Mead',options=dict(xatol=1e-4,fatol=1e-6,initial_simplex=np.array([x0,x0+[.03,0,0],x0+[0,.03,0],x0+[0,0,.01]]))); q=r.x; print('plan local',q.round(4),-r.fun,[round(sc(q,f),3) for f in FF])
    for x in (-3.33,3.27): print('pied',x,round(q[0]+q[1]*.3+q[2]*x,3),'fond',round(q[0]+q[1]*-.92+q[2]*x,3))
    for f in (284,292,300,310,314,316,320,330,344): N,d=plan(f,q); print(f,'monde : y =',round(d/N[1],3),'+',round(-N[2]/N[1],4),'z +',round(-N[0]/N[1],4),'x')
