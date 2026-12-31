# cartes à bord blanc du plan F : cadre blanc -> centre, longueur, hauteur, angle
import cv2,numpy as np,sys
def cartes(n,minL=40):
    im=cv2.imread(f'rh/{n:04d}.png'); h=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2HSV); H,S,V=h[...,0],h[...,1],h[...,2]
    w=((S<.42)&(V>.45)).astype(np.uint8); d=((V<.32)&(S<.62)).astype(np.uint8)
    m=((w|d)>0).astype(np.uint8)
    if n<369: m[:420]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
    # on garde le sombre entouré de blanc
    k,L,st,ce=cv2.connectedComponentsWithStats(m); out=[]
    for i in range(1,k):
        q=L==i; a=int(q.sum())
        if a<500: continue
        wb=int((q&(w>0)).sum()); 
        if wb<.06*a: continue
        p=np.argwhere(q)[:,::-1].astype(np.float32); (cx,cy),(W,Hh),an=cv2.minAreaRect(p)
        if W<Hh: W,Hh=Hh,W; an+=90
        an=(an+90)%180-90
        if W<minL: continue
        out.append((round(cx),round(cy),round(W),round(Hh),round(an),round(a/(W*Hh+1),2),round(wb/a,2),st[i,0]<=1 or st[i,0]+st[i,2]>=719 or st[i,1]+st[i,3]>=1279))
    return out
if __name__=='__main__':
    for n in range(int(sys.argv[1]),int(sys.argv[2])):
        print(n,' | '.join(f"{x},{y} L{w}x{h} {a}° f{f} b{b}{'*' if e else ''}" for x,y,w,h,a,f,b,e in cartes(n)))
