# bordE.py [dossier] : profil perpendiculaire au bord de l'icône de l'enseigne (haut, bas, gauche, droite), chez lui et chez nous, dans le repère de sa face
import sys,json; sys.path.insert(0,'/tmp'); import cv2,numpy as np
P=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))['icE']; D=27.8797; S=2.45
def rot(x,y,z):
    a,b=np.cos(x),np.sin(x); c,d=np.cos(y),np.sin(y); e,f=np.cos(z),np.sin(z)
    return np.array([[c*e,-c*f,d],[a*f+b*e*d,a*e-b*f*d,-b*c],[b*f-a*e*d,b*e+a*f*d,a*c]])
def px(f,q):
    i=min(max(f-P['a'],0),len(P['v'])-1); v=P['v'][i]; R=rot(*v[3:6]); w=q@R.T+np.array(v[:3]); s=D/(D-w[:,2]); return np.stack([(540+w[:,0]*100*s)/1.5,(960-w[:,1]*100*s)/1.5],1).astype(np.float32)
def coupe(im,f,cote,d,e):
    t=np.linspace(-.26,.26,81)*S; r=0.
    for u in t:
        h=S*.4755+d; q={'gauche':np.stack([-h,np.full(d.size,u),0*d],1),'droite':np.stack([h,np.full(d.size,u),0*d],1),'haut':np.stack([np.full(d.size,u),h,0*d],1),'bas':np.stack([np.full(d.size,u),-h,0*d],1)}[cote]
        p=px(f,q)*e+(e-1)/2; r=r+cv2.remap(im,p[None,:,0],p[None,:,1],cv2.INTER_LINEAR)[0]/t.size
    return r[:,::-1]
if __name__=='__main__':
    d=np.arange(-.12,.16,.0125); dos=sys.argv[1] if len(sys.argv)>1 else '/tmp/n7'; F=[int(v) for v in (sys.argv[2] if len(sys.argv)>2 else '300,330').split(',')]
    for f in F:
        a=cv2.imread('/tmp/rh/%04d.png'%f).astype(np.float32); b=cv2.imread(dos+'/%04d.jpg'%f).astype(np.float32)
        for c in ('gauche','droite','haut','bas'):
            A,B=coupe(a,f,c,d,1.),coupe(b,f,c,d,1.5); print(f,c); print('  d   ',' '.join('%11.3f'%v for v in d[::1])); print('  lui ',' '.join('%11s'%('%d,%d,%d'%tuple(v)) for v in A)); print('  nous',' '.join('%11s'%('%d,%d,%d'%tuple(v)) for v in B))
