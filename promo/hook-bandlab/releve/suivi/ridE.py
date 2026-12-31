# plan du rideau (plan E) redressé sur l'original : coordonnées locales X -3.2..3.2, Y -4.6..5.6
import sys; sys.path.insert(0,'/tmp'); from cadres import *
def repere(f):
    i=pose('icE',f); R=rot(-.117,i[4]+.022,i[5]+.011); V=np.array([-.04,5.284,2.858])@R.T; P=np.array([i[0]*.909-V[0],i[1]*.909-V[1],D-(D-i[2])*.909-V[2]]); return R,P
def carte(f,X0=-3.2,X1=3.2,Y0=-4.6,Y1=5.6,k=100,z=0):
    R,P=repere(f); W=int((X1-X0)*k); H=int((Y1-Y0)*k); u,v=np.meshgrid(np.arange(W),np.arange(H)); X=X0+(u+.5)/k; Y=Y1-(v+.5)/k; w=np.stack([X,Y,np.full_like(X,z)],-1)@R.T+P; s=D/(D-w[...,2]); mx=(540+w[...,0]*100*s)/1.5; my=(960-w[...,1]*100*s)/1.5; return cv2.remap(orig(f),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR)
if __name__=='__main__':
    L=[carte(f) for f in (300,308,318,330,342)]; o=np.hstack(L); o=cv2.resize(o,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA)
    for y in range(-4,6): yy=int((5.6-y)*60); cv2.putText(o,str(y),(2,yy+4),0,.4,(0,255,255),1); cv2.line(o,(0,yy),(6,yy),(0,255,255),1)
    cv2.imwrite('/tmp/v/ridE.jpg',o)
