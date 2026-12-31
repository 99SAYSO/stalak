import cv2,numpy as np,json,math
def barre(d,n):
    s=cv2.imread(f'{d}/{n:04d}.'+('png' if d=='rh' else 'jpg')); s=cv2.resize(s,(720,1280)) if s.shape[1]!=720 else s
    b,g,r=[s[:,:,i].astype(int) for i in range(3)]; nr=~((r>150)&(g<60)&(b<70))
    # barre : première ligne (du haut) où plus de 380 px non rouges
    ys=[y for y in range(400,640) if nr[y].sum()>400]
    y0=ys[0]; y=y0+14; xs=np.where(nr[y])[0]; 
    return y0,xs[0],xs[-1]
m=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json'))['calD']; a=m['a']; print('a',a,len(m['v']))
for n in range(235,283):
    o=barre('rh',n)
    try: q=barre('n',n)
    except Exception as e: q=None
    v=m['v'][n-a] if 0<=n-a<len(m['v']) else None
    print(n,'orig',o,o[2]-o[1],'nous',q,(q[2]-q[1]) if q else '', [round(z,2) for z in v] if v else '')
