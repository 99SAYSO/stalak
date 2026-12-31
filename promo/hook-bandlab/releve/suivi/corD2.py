import sys; sys.path.insert(0,'/tmp')
from corD import *
def im(d,n):
    s=cv2.imread(f'{d}/{n:04d}.'+('png' if d=='rh' else 'jpg')); return cv2.resize(s,(720,1280),interpolation=cv2.INTER_CUBIC) if s.shape[1]!=720 else s
def mes(d,n):
    s=im(d,n); b,g,r=[s[:,:,i].astype(int) for i in range(3)]; nr=~((r>150)&(g<60)&(b<70)); y0,x0,x1=barre(d,n); cx=(x0+x1)/2; u=(x1-x0)/7.7
    haut=[np.where(nr[380:560,int(cx+k*u)])[0][0]+380 for k in(-1.95,-.65,.65,1.95)]
    bl=(r>140)&(g>120)&(b>120); bas=[]
    for k in(-3,-1.5,0): 
        q=np.where(bl[700:1180,int(cx+k*u)])[0]; 
        # dernier blanc continu
        z=q[0]; 
        bas.append(700+[v for i,v in enumerate(q) if i==0 or True][-1] if len(q) else 0)
    return x0,x1,np.mean(haut),bas
if __name__=='__main__':
    for n in (239,244,246,248,252,254,256,258,264,270,276,281):
        o=mes('rh',n); q=mes('n',n); print(n,'orig',[round(float(z),1) for z in (*o[:3],*o[3])],'nous',[round(float(z),1) for z in (*q[:3],*q[3])])
