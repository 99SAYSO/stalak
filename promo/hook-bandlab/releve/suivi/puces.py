# étiquettes colorées qui volent : composantes par couleur -> centre, longueur, angle, bout où se trouve le carré noir
import cv2,numpy as np,json,sys
im=cv2.imread('rh/0121.png'); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
PAL={'rose':(343,.62,.9),'vert':(153,.7,.85),'jaune':(56,.88,.93),'lavande':(231,.42,.93),'cyan':(188,.6,.87),'orange':(31,.75,.93),'or':(45,.75,.95),'violet':(284,.4,.9)}
def comps(n,minA=250):
    im=cv2.imread(f'rh/{n:04d}.png'); h=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2HSV); H,S,V=h[...,0],h[...,1],h[...,2]; out=[]
    for c,(ph,ps,pv) in PAL.items():
        dh=np.abs((H-ph+180)%360-180); tol=7 if c in('jaune','or','orange') else 14
        m=((dh<tol)&(S>ps*.55)&(V>.55)).astype(np.uint8)
        if c in('lavande','violet'): m&=(S<.68)
        if c=='rose': m&=(S<.8)
        m[:330]=0
        # bouche les lettres et le carré noir
        m2=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11)))
        k,L,st,ce=cv2.connectedComponentsWithStats(m2)
        for i in range(1,k):
            a=int((m[L==i]).sum())
            if a<minA: continue
            p=np.argwhere(L==i)[:,::-1].astype(np.float32); r=cv2.minAreaRect(p); (cx,cy),(w,hh),an=r
            if w<hh: w,hh=hh,w; an+=90
            an=(an+90)%180-90
            # bout du carré noir
            u=np.array([np.cos(np.radians(an)),np.sin(np.radians(an))]); q=[]
            for s in(-1,1):
                x,y=(np.array([cx,cy])+u*s*w*.37).astype(int); z=im[max(0,y-int(hh*.2)-1):y+int(hh*.2)+2,max(0,x-int(hh*.2)-1):x+int(hh*.2)+2]; q.append(z.mean() if z.size else 255)
            out.append((c,round(cx),round(cy),round(w),round(hh),round(an),round(a/(w*hh+1),2),'G' if q[0]<q[1] else 'D',st[i,0]<=1 or st[i,0]+st[i,2]>=719 or st[i,1]+st[i,3]>=1279))
    return out
if __name__=='__main__':
    for n in range(int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])):
        print(n,' | '.join(f"{c} {x},{y} L{w}x{h} {a}° {f}{b}{'*' if e else ''}" for c,x,y,w,h,a,f,b,e in comps(n)))
