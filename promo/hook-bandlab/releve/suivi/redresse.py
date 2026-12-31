# redresse.py piste image p zl u0 v0 u1 v1 pxu sortie [dossier] : vue de face d'un objet suivi, en unités de l'objet (original à gauche, nous à droite)
import cv2,numpy as np,json,sys
M=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); D=9.6/np.tan(np.radians(19))
def rot(rx,ry,rz):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def pose(n,f): a,v=M[n]['a'],M[n]['v']; q=min(max(f-a,0),len(v)-1); i=min(len(v)-2,int(q)); u=q-i; return np.array(v[i])*(1-u)+np.array(v[i+1])*u
def ecran(m,p,pts,R=None): # points locaux [N,3] -> px 720
    R=rot(*m[3:6]) if R is None else R; W=(np.asarray(pts,float)-[0,0,p])@R.T+m[:3]; s=D/(D-W[:,2]); return np.stack([(540+W[:,0]*100*s)/1.5,(960-W[:,1]*100*s)/1.5],1)
def vue(img,m,p,zl,u0,v0,u1,v1,k):
    e=img.shape[1]/720; w,h=int(round((u1-u0)*k)),int(round((v1-v0)*k)); src=ecran(m,p,[[u0,v1,zl],[u1,v1,zl],[u1,v0,zl],[u0,v0,zl]])*e; H=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(src)); return cv2.warpPerspective(img,H,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
if __name__=='__main__':
    n,f=sys.argv[1],int(sys.argv[2]); p,zl,u0,v0,u1,v1,k=[float(v) for v in sys.argv[3:10]]; m=pose(n,f); r=[]
    for d in ['/tmp/rh/%04d.png'%f]+([sys.argv[11]+'/%04d.jpg'%f] if len(sys.argv)>11 else []):
        q=vue(cv2.imread(d),m,p,zl,u0,v0,u1,v1,k); pas=.5 if (u1-u0)>3 else .1
        for g in np.arange(np.ceil(u0/pas)*pas,u1,pas): x=int((g-u0)*k); cv2.line(q,(x,0),(x,8 if abs(g-round(g))>.01 else 16),(0,255,255),1)
        for g in np.arange(np.ceil(v0/pas)*pas,v1,pas): y=int((v1-g)*k); cv2.line(q,(0,y),(8 if abs(g-round(g))>.01 else 16,y),(0,255,255),1)
        r.append(q)
    cv2.imwrite(sys.argv[10],np.hstack(r),[1,94])
