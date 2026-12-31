# téléphone de droite du plan K : rotation et x constants, hauteur et profondeur libres
import sys; sys.path.insert(0,'/tmp'); from ajK import *
F=list(range(606,649,3)); G={f:g(f) for f in F}; K0=json.load(open('/tmp/ajK.json'))['K0']; P,N=points(W,H,R); dy=np.array([K0[str(f)][1] for f in F]); dz=np.array([K0[str(f)][2] for f in F])
s=np.array([3.98,-.03,-.42,-.175,*(dy-.02),*(dz)]) # x, rx, ry, rz, y(t), z(t)
pose=lambda s,i:np.array([s[0],s[4+i],s[4+len(F)+i],s[1],s[2],s[3]])
for port in (16,12,8,6,4,3,3):
    O=[]
    for i,f in enumerate(F):
        S,t,h,ok=cherche(G[f],pose(s,i),P,N,port,'trait'); ok=ok&(h>10)&~masqueK(S)&~((S[:,0]>655)&(S[:,1]>860)); O.append((S[ok],t[ok],P[ok]))
    def r(q):
        L=[((px(pose(q,i),p)-S)*t).sum(1) for i,(S,t,p) in enumerate(O)]; return np.concatenate(L+[np.diff(q[4:4+len(F)]-dy)*30,np.diff(q[4+len(F):]-dz)*6])
    z=least_squares(r,s,loss='soft_l1',f_scale=.7); s=z.x; e=r(s); print('port',port,'constantes',np.round(s[:4],3),'écart médian',np.round(np.median(np.abs(e)),2),'points',len(e),'bons',int((np.abs(e)<1.2).sum()))
print('y',np.round(s[4:4+len(F)],3)); print('z',np.round(s[4+len(F):],3)); print('y K0',np.round(dy,3)); print('z K0',np.round(dz,3))
json.dump({'F':F,'s':s.tolist()},open('/tmp/ajK1.json','w'))
Im=[]
for f in (606,624,645):
    i=F.index(f); im=cv2.resize(orig(f),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); q=[]
    for (x,y,a0) in ((W/2-R,H/2-R,0),(-W/2+R,H/2-R,90),(-W/2+R,-H/2+R,180),(W/2-R,-H/2+R,270)): q+=[(x+R*np.cos(np.radians(a0+t)),y+R*np.sin(np.radians(a0+t))) for t in range(0,91,10)]
    cv2.polylines(im,[np.round(px(pose(s,i),q)*16).astype(np.int32)],True,(0,255,0),1,cv2.LINE_AA,3); m=np.array(K0[str(f)][:6]); cv2.polylines(im,[np.round(px(m,q)*16).astype(np.int32)],True,(0,255,255),1,cv2.LINE_AA,3); Im.append(im[840:2020])
cv2.imwrite('/tmp/v/der/k.jpg',np.hstack(Im),[1,90])
