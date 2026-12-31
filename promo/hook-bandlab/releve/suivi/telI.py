import sys; sys.path.insert(0,'/tmp')
import phD, icD
from icD import *
H=9.0; W0=H*.485; regle(W0,H,24,46,.98)
bar={int(k):v for k,v in json.load(open('barI.json')).items()}
haut=lambda n: float(np.interp(n,[496,497,498,499,500,501,502,503,504,506,508,509,510,511,512,513,514,515,517,525,537],[515,511,507.5,505,502.5,500.7,499.2,498,497.3,496,495.5,495.2,483,484.7,486.8,487.8,489,490,490.6,490,488]))
cote,quoi=sys.argv[1],sys.argv[2]
lire0=phD.lire
def lire1(n,m,s,*a):
    v,ok=lire0(n,m,s,*a); q=np.array(pts(m,phD.P)); x,y=(q if q.shape[0]==2 else q.T); g,d=bar[n]
    cache=(x>g-6)&(x<d+6)&(y>haut(n)-18)
    if cote=='g': cache|=(y>520)&(504<=n<=517)
    else: cache|=((y>530)&(499<=n<=509))|((x>470)&(y>900))
    return v,ok&~cache
phD.lire=lire1; icD.lire=lire1
if cote=='g': q=[[-20,448.2],[225.5,440.2],[254,958.8],[12.8,988.9]]; x0=[-3.8,-1.3,-2,-.1,.25,.05]
else: q=[[527.5,459.5],[774,473.3],[748,1004],[500,975]]; x0=[4.8,-1.5,-2,-.1,-.2,-.08]
m=least_squares(lambda m:(np.array(pts(m,phD.C)).T-np.array(q,float)).ravel(),x0).x
print('525',np.round(m,3),np.round(np.array(pts(m,phD.C)).T,1).tolist())
K=dict(k=(.3,8,8),ec=(6,2.5))
S={'a':[525,527,529,531,533,535,537],'b':[525,523,521,519,517,515,514,513,512],'c':[525]}[quoi]
if quoi=='c':
    B=json.load(open(f'telI_{cote}_b.json')); g=np.array(B['512']); T={s:lire1(525,m,s)[0] for s in (6,2.5)}; S=[511,510,509,508,506,504,502,500,498,497,496]
    g[2]+=.3; a,T=suit(525,g,S,T,**K)
else: a,T=suit(525,m,S,None,**K)
json.dump({n:v.tolist() for n,v in a.items()},open(f'telI_{cote}_{quoi}.json','w'))
