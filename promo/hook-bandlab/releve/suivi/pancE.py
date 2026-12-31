import sys; sys.path.insert(0,'/tmp')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from planE4 import *
s=np.load('rigE.npy')
def eul(r): b=math.asin(max(-1,min(1,r[0,2]))); return math.atan2(-r[1,2],r[2,2]),b,math.atan2(-r[0,1],r[0,0])
WP,HP=6.73,2.42; regle(WP,HP,90,40,.97)
def dq(q,x0): return least_squares(lambda m:np.r_[(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),30*(m[3]+.12),30*(m[4]-.0)],x0).x
q={326:[[139.6,729.7],[591.4,778.9],[578.2,936],[120.4,894]],323:[[125,731],[598,756],[598,922],[122,907]],322:[[76,734],[653,711],[662,911],[71,935]],321:[[20,744],[690,671],[700,905],[25,985]],320:[[-20,752],[730,632],[745,880],[-10,1005]]}
m=dq(q[326],[0,-2.5,0,-.12,0,-.1]); print('326',np.round(m,3),'res',np.abs(np.array(pts(m,phD.C)).T-np.array(q[326])).max().round(2))
S=(8,4,2); a,T=suit(326,m,range(326,345),ec=S,k=(.6,20,20),imprime=False); T={z:lire(326,m,z)[0] for z in (16,8,4,2.5,2)}; b,_=suit(326,m,[325,324],T,ec=S,k=(.6,20,20),imprime=False); d={**a,**b}
for n in (323,322,321,320):
    m0=dq(q[n],[0,-2.5,2,-.12,0,0]); c,_=suit(326,m0,[n],T,ec=(16,8,4,2.5),k=(.2,20,20),imprime=False); d[n]=c[n]
Tl={}
for n in sorted(d):
    r,O=rig(n,s); q_=r.T@R(*d[n][3:]); p=r.T@(np.array(d[n][:3])-O); Tl[n]=[*p,*eul(q_)]; v,ok=lire(n,d[n],2)
    if n<330 or n%4==0: print(n,'local',np.round(Tl[n],3).tolist(),'ecart',round(float(np.median(np.abs(v-T[2])[ok])),1),np.round(np.array(pts(d[n],phD.C)).T).astype(int).tolist())
json.dump({n:list(map(float,v)) for n,v in Tl.items()},open('pancE.json','w'))
