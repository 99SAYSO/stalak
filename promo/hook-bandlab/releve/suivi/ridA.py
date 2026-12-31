import sys; sys.path.insert(0,'/tmp'); from cadres import *
from scipy.ndimage import gaussian_filter
I=cv2.imread('/tmp/v/ridmed.png').astype(np.float32); G=I[...,1]; H,W=G.shape; k=100; Y=5.6-(np.arange(H)+.5)/k; X=-3.2+(np.arange(W)+.5)/k; XX,YY=np.meshgrid(X,Y)
a=np.clip((123-G)/(123-36),0,1); ok=(XX>-2.98)&(XX<2.93)&(YY<5.28)&(YY>-3.8)
for i in range(16): y=-4.58+.73+i*.681+.013; ok&=~((YY>y-.09)&(YY<y+.13))
logo=(YY>4.45)&(XX>-1.45)&(XX<1.25); ok&=~logo
# pancarte (quadrilatère un peu élargi) et note du bas
q=np.array([[-3.4,1.80],[3.4,1.28],[3.4,-1.36],[2.9,-1.36],[-3.4,-.80]]); m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.stack([(q[:,0]+3.2)*k,(5.6-q[:,1])*k],1).astype(np.int32)],1); ok&=m==0; ok&=~((YY<-2.02)&(YY>-3.22))
def comble(a,ok): # remplit les trous : le long de la colonne, puis de proche en proche
    a=np.where(ok,a,0).astype(np.float64); w=ok.astype(np.float64); r=a.copy(); done=ok.copy()
    for s in (3,6,12,25,50,100):
        A=gaussian_filter(a*w,(s,s*.5)); B=gaussian_filter(w,(s,s*.5)); n=(~done)&(B>.05); r[n]=(A/np.maximum(B,1e-9))[n]; done|=n
    return gaussian_filter(r,1.6)
h1=ok&(YY>1.2); A1=comble(a,h1); A1*=np.clip((YY-.9)/.8,0,1); h2=ok&(YY<0); A2=comble(a,h2); A2*=(YY<1)*np.clip((YY+2.3)/.5,0,1); A2=np.clip(A2-.06,0,1)
print('A1',A1.max().round(2),'A2',A2.max().round(2))
def ecrit(A,nom): A=cv2.resize(A.astype(np.float32),(320,510),interpolation=cv2.INTER_AREA); o=np.zeros((510,320,4),np.uint8); o[...,:3]=(40,36,64); o[...,3]=np.clip(A*255,0,255); cv2.imwrite('/home/user/stalak/promo/hook-bandlab/assets/'+nom,o); return A
v=np.hstack([ecrit(A1,'rideau-ombre.png'),ecrit(A2,'rideau-pancarte.png'),cv2.resize(np.where(ok,a,0),(320,510))]); cv2.imwrite('/tmp/v/ridA.png',v*255)
# voile de la vitre du téléphone, image par image
from ecranE import ecran
for f in (284,286,288,290,292,294): e=ecran(orig(f),f); print(f,'y208',[(x,int(e[204:212,x-3:x+4,1].mean())) for x in range(20,620,60)],'y330',[(x,int(e[326:334,x-3:x+4,1].mean())) for x in (20,80,140,200,350,420,500,560,600)],'curseur',int(np.argmax(e[1005:1012,240:360].sum((0,2)))+240) )
