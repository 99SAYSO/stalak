import sys; sys.path.insert(0,'/tmp'); from cases import *
def cale2(p0,J,tours=(16,9,5,3,3)): # largeur, x0 et z0 fixes : on cherche la première ligne, le pas et la hauteur
    v=np.array([p0[1],p0[2],p0[5]]); P=lambda v:[0,v[0],v[1],.19,4.5,v[2]]
    for L in tours:
        O=[(n,k,*obs(P(v),n,k,L)) for n,k in J]
        r=least_squares(lambda v:np.concatenate([((ec3(G[n-a],points(P(v),n,k)[0])-c)*u).sum(1)*w for n,k,c,u,w in O]),v,loss='soft_l1',f_scale=1.); v=r.x
    e=np.concatenate([((ec3(G[n-a],points(P(v),n,k)[0])-c)*u).sum(1)[w>0] for n,k,c,u,w in O]); return v,np.sqrt(np.median(e**2))
if __name__=='__main__':
    for J in ([(n,k) for n in (100,102) for k in (0,1)],[(n,k) for n in (108,109) for k in (0,1,2)],[(n,k) for n in (113,114) for k in range(4)],[(n,k) for n in (118,119) for k in range(4)],[(121,k) for k in range(5)],[(126,k) for k in range(5)],[(127,k) for k in range(5)],[(131,k) for k in range(5)],[(133,k) for k in range(5)],[(136,k) for k in range(5)],[(139,k) for k in range(3)],[(142,k) for k in range(3)],[(152,k) for k in range(4)],[(158,k) for k in range(4)]):
        b=min((cale2([0,y,1.4,.19,4.66,1.18],J) for y in (2.6,2.3)),key=lambda t:t[1]); print(J[0][0],J[-1][0],'première ligne %.3f pas %.3f hauteur %.3f'%tuple(b[0]),'écart %.2f'%b[1])
