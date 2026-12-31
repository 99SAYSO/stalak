import sys; sys.path.insert(0,'/tmp'); from ecranP import *; import re
e=3; R=[('Vocals',(229,48,85),141.6,326.8,157,40),('Adlibs',(177,84,231),270.2,302.8,284.8,37),('Beat',(231,204,5),129.6,478.2,145.6,60),('Bass',(32,209,131),205.4,373.4,221.6,46)]
src=open('/home/user/stalak/promo/hook-bandlab/film.js').read(); OLD={n:[int(v) for v in re.search(n+r': \[([\d, ]+)\]',src[src.index('const ONDES_E'):]).group(1).split(',')] for n,*_ in R}
FR=[284,287,290,292,294,296,298,300,302,304,306]; U={f:cv2.GaussianBlur(lui(f,e),(0,0),.6).astype(np.float32) for f in FR}; N={f:cv2.GaussianBlur(nous(f,'/tmp/n6',e),(0,0),.6).astype(np.float32) for f in (284,300)}
lim={0:300,1:303,2:305,3:306}
def carte(I,i,c,x0,n,pas=7.564): # part de blanc le long de chaque barre
    y=353.2+168.5*i; ya,yb=int((y+31)*e),int((y+137)*e); c=np.array(c,float)[::-1]; w=np.array([250,250,252.])-c; o=[]
    for k in range(n): x=(x0+k*pas)*e; q=I[ya:yb,int(round(x-1.2*e)):int(round(x+1.2*e))+1].mean(1); o.append(np.clip(((q-c)@w)/(w@w),-.2,1.2))
    return np.array(o)
def dephase(I,i,c,x0,n): # petit décalage horizontal de la série de barres
    y=353.2+168.5*i; c=np.array(c,float)[::-1]; w=np.array([250,250,252.])-c; q=I[int((y+60)*e):int((y+106)*e)].mean(0); m=((q-c)@w)/(w@w); best=max(((sum(m[int(round((x0+d+k*7.564)*e))]-m[int(round((x0+d+(k+.5)*7.564)*e))] for k in range(n)),d) for d in np.arange(-3,3.1,.33))); return best[1]
OUT={}
for i,(n,c,a,w,x0,nb) in enumerate(R):
    H=[];D=[];pk=[]
    for f in FR:
        if f>lim[i]: continue
        d=dephase(U[f],i,c,x0,nb); D.append(d); m=carte(U[f],i,c,x0+d,nb); lec=271.4+(f-284)*2.95; mp=np.percentile(m.max(1),70); pk.append(mp); h=np.clip(m,0,None).sum(1)/e/mp; h[np.abs(x0+np.arange(nb)*7.564-lec)<9]=np.nan; H.append(h)
    h=np.nanmedian(np.array(H),0); m=carte(N[300],i,c,x0,nb); hn=np.clip(m,0,None).sum(1)/e/np.percentile(m.max(1),70); g=np.polyfit(hn[~np.isnan(h)],np.array(OLD[n])[~np.isnan(h)],1)
    v=np.round(np.polyval(g,h)).astype(int); OUT[n]=v.tolist(); print(n,'décalage x',np.round(np.median(D),2),'blancheur lui',np.round(np.median(pk),2),'nous',np.round(np.percentile(m.max(1),70),2),'droite',g.round(2)); print('  ancien',OLD[n]); print('  mesuré',v.tolist())
import json; json.dump(OUT,open('/tmp/ondesP.json','w'))
