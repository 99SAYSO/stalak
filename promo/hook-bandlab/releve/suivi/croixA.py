import cv2,numpy as np
D=27.88; F=1858.7
def axe(u,t):
    u=np.array(u,float); u/=np.linalg.norm(u); K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def rot(a,b,c): return axe((0,0,1),a)@axe((1,0,0),b)@axe((0,0,1),c)
def proj(P): return np.stack([360+F*P[:,0]/(D-P[:,2]),640-F*P[:,1]/(D-P[:,2])],1)
def dessine(im,px,py,e,a,b,c,s=2):
    # position : profondeur telle que l'échelle vaut e, au point px,py de l'écran
    z=D*(1-1/e); X=(px-360)*(D-z)/F; Y=(640-py)*(D-z)/F; R=rot(a,b,c); t=np.linspace(0,2*np.pi,90)
    def tr(P,col): q=(proj(P@R.T+np.array([X,Y,z]))*s).astype(np.int32); cv2.polylines(im,[q.reshape(-1,1,2)],False,col,2)
    for r,zz,col in ((1.5,.15,(255,0,0)),(1.215,.23,(0,255,0)),(1.46,-.34,(255,160,0))): tr(np.stack([r*np.cos(t),r*np.sin(t),0*t+zz],1),col)
    for g in (1,-1):
        L=.81; ca,sa=np.cos(g*np.pi/4),np.sin(g*np.pi/4); tr(np.array([[-L*ca,-L*sa,.55],[L*ca,L*sa,.55]]),(0,0,255))
if __name__=='__main__':
    P={66:(331,793,2.02,-1.40,1.36,.5),67:(272,911,2.32,-1.62,1.17,.6),68:(236,1102,2.5,-1.87,1.0,.75),69:(205,1318,2.85,-1.98,.95,.85)}
    L=[]
    for n,p in P.items():
        im=cv2.imread(f'/tmp/rh/{n:04d}.png'); im=cv2.copyMakeBorder(im,0,260,0,0,cv2.BORDER_CONSTANT,value=(60,60,60)); g=cv2.resize(im,None,fx=2,fy=2); dessine(g,*p); L.append(cv2.resize(g[1100:3080,0:1100],None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA)); cv2.putText(L[-1],str(n),(8,30),0,.8,(255,0,255),2)
    cv2.imwrite('/tmp/v/fin/croix2.jpg',np.hstack(L),[1,90])
