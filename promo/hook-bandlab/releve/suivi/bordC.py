import cv2,numpy as np,sys
# téléphone du plan C (sombre sur fond clair) : ses quatre bords, original et nôtre
def ligne(P):
    P=np.array(P,float); 
    if len(P)<6: return None
    A=np.polyfit(P[:,0],P[:,1],1)
    for _ in range(5): r=P[:,1]-np.polyval(A,P[:,0]); ok=np.abs(r)<max(.8,2*np.median(np.abs(r))); A=np.polyfit(P[ok,0],P[ok,1],1)
    return A
def cherche(v,s,run=8): # premier passage du clair au sombre qui dure
    d=v<s; 
    for i in range(1,len(v)-run):
        if d[i:i+run].all():
            if i==0: return None
            return i-1+(v[i-1]-s)/(v[i-1]-v[i]+1e-6) if v[i-1]>v[i] else i
    return None
def bords(im,x0=40,x1=700,ys=(480,900),xs=(230,460),haut=330,bas=1160):
    g=cv2.GaussianBlur(im,(0,0),.8).astype(np.float32).max(2); s=125; R={}
    R['g']=ligne([(y,x0+c) for y in range(*ys,8) if (c:=cherche(g[y,x0:x1],s)) is not None])
    R['d']=ligne([(y,x1-1-c) for y in range(*ys,8) if (c:=cherche(g[y,x0:x1][::-1],s)) is not None])
    R['h']=ligne([(x,haut+c) for x in range(*xs,6) if (c:=cherche(g[haut:800,x],s)) is not None])
    R['b']=ligne([(x,bas-1-c) for x in range(*xs,6) if (c:=cherche(g[700:bas,x][::-1],s)) is not None])
    return R
if __name__=='__main__':
    d=sys.argv[2] if len(sys.argv)>2 else '/tmp/im3'
    for n in map(int,sys.argv[1].split(',')):
        L=[]
        for f in (f'/tmp/rh/{n:04d}.png',f'{d}/{n:04d}.jpg'):
            im=cv2.imread(f); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); R=bords(im); v=lambda k,t:np.polyval(R[k],t) if R[k] is not None else np.nan
            L.append([v('g',500),v('g',900),v('d',500),v('d',900),v('h',240),v('h',450),v('b',240),v('b',450)])
        o,p=np.array(L); print(n,'original',np.round(o,1),'écart',np.round(p-o,1))
