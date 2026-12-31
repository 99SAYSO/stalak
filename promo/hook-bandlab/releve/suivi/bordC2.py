# téléphone gris : ses bords visibles (gauche, haut, bas), original et nous, points un par un
import sys; sys.path.insert(0,'/tmp'); from bordC import *
def lis(im,n):
    g=cv2.GaussianBlur(im,(0,0),.8).astype(np.float32).max(2); s=170; R={}; xh=(260,330) if n>176 else (260,470); xb=(200,250) if n>176 else (230,460)
    R['g']=ligne([(y,60+c) for y in range(470,1000,8) if (c:=cherche(g[y,60:500],s,5)) is not None])
    R['h']=ligne([(x,330+c) for x in range(*xh,4) if (c:=cherche(g[330:700,x],s,5)) is not None])
    R['b']=ligne([(x,1180-c) for x in range(*xb,4) if (c:=cherche(g[800:1181,x][::-1],s,5)) is not None])
    R['d']=ligne([(y,700-c) for y in range(470,900,8) if (c:=cherche(g[y,200:701][::-1],s,5)) is not None]) if n<177 else None
    v=lambda k,t:np.polyval(R[k],t) if R[k] is not None else np.nan
    return [v('g',500),v('g',750),v('g',1000),v('h',270),v('h',330),v('b',210 if n>176 else 240),v('b',250 if n>176 else 450),v('d',500),v('d',900)]
if __name__=='__main__':
    for n in map(int,sys.argv[1].split(',')):
        L=[]
        for f in (f'/tmp/rh/{n:04d}.png',f'{sys.argv[2]}/{n:04d}.jpg'):
            im=cv2.imread(f); L.append(lis(im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA),n))
        o,p=np.array(L); print(n,'lui',np.round(o,1),'écart',np.round(p-o,1))
