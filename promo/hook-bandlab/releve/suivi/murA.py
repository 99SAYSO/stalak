# murA.py : de combien chaque tuile du mur est décalée chez nous par rapport à l'original (px de 720), plans A et J
import cv2,numpy as np,sys,json
from multiprocessing import Pool
def g(p): im=cv2.imread(p); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),2.)
Z={'h0':(50,352,205,425),'h1':(300,352,460,425),'h3':(570,352,716,425),'c3':(560,480,716,560),'g1':(2,480,56,700),'b3':(590,880,716,985),'g2':(2,800,56,960)}
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/im5'
def un(f):
    a,b=g('/tmp/rh/%04d.png'%f),g(D+'/%04d.jpg'%f); L={}
    for n,(x0,y0,x1,y1) in Z.items():
        A=b[y0:y1,x0:x1]; m=60 if n in('b3','g2') else 26; X0,Y0=max(0,x0-m),y0-m; X1=min(720,x1+m); B=a[Y0:y1+m,X0:X1]; r=cv2.matchTemplate(B,A,cv2.TM_CCOEFF_NORMED); _,v,_,(px,py)=cv2.minMaxLoc(r); s=[0.,0.]
        if 0<px<r.shape[1]-1: q=r[py,px-1:px+2]; s[0]=float(.5*(q[0]-q[2])/(q[0]-2*q[1]+q[2]-1e-9))
        if 0<py<r.shape[0]-1: q=r[py-1:py+2,px]; s[1]=float(.5*(q[0]-q[2])/(q[0]-2*q[1]+q[2]-1e-9))
        L[n]=(px+X0-x0+s[0],py+Y0-y0+s[1],float(v))
    return f,L
if __name__=='__main__':
    F=[int(v) for v in sys.argv[2].split(',')]
    with Pool(4) as P: R=P.map(un,F)
    print('      '+''.join('%-20s'%n for n in Z))
    for f,L in R: print('%4d  '%f+''.join('%-20s'%('%+.1f %+.1f (%.2f)'%L[n]) for n in Z))
    json.dump({str(f):L for f,L in R},open('/tmp/murA.json','w'))
