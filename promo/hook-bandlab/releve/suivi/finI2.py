import json,numpy as np
P='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'; M=json.load(open(P)); ns=np.arange(496,539)
L=lambda f:{int(k):np.array(v) for k,v in json.load(open(f)).items()}
g={}; [g.update(L(f'tI7_g_{q}.json')) for q in 'abc']
for n,z,x,y in ((502,-5.47,-3.855,-1.266),(503,-5.20,-3.882,-1.262),(504,-5.0,-3.906,-1.255),(505,-4.86,-3.93,-1.243),(506,-4.75,-3.952,-1.228),(507,-4.66,-3.972,-1.21),(508,-4.58,-3.992,-1.187),(509,-4.50,-4.01,-1.162)):
    w=(n-501)/9; g[n]=np.r_[x,y,z,g[501][3:]*(1-w)+g[510][3:]*w]
ks=sorted(g); G=np.array([[np.interp(n,ks,[g[k][i] for k in ks]) for i in range(6)] for n in ns])
kz=[496,497,498,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,519,522,525,527,530,533,538]
vz=[-8.2,-7.2,-6.55,-6.03,-5.67,-5.38,-5.17,-5.0,-4.87,-4.77,-4.69,-4.63,-4.58,-4.54,-2.21,-2.69,-3.03,-3.34,-3.52,-3.67,-3.78,-3.84,-3.92,-3.93,-3.875,-3.81,-3.745,-3.66,-3.54]
X=np.interp(ns,[496,497,501,505,510,517,525,538],[4.75,4.72,4.59,4.48,4.366,4.319,4.302,4.296]); Y=np.interp(ns,[496,497,499,501,504,507,510,513,517,522,525,530,533,538],[-1.31,-1.30,-1.26,-1.235,-1.235,-1.26,-1.295,-1.346,-1.416,-1.491,-1.522,-1.543,-1.536,-1.50])
Dr=np.c_[X,Y,np.interp(ns,kz,vz),0*ns-.003,0*ns-.655,np.interp(ns,[496,499,502],[-.137,-.118,-.11])]
M['telIg']=dict(a=496,v=G.round(4).tolist()); M['telId']=dict(a=496,v=Dr.round(4).tolist()); json.dump(M,open(P,'w'))
p='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(p).read(); i=s.index(" pose(telI[0], mix(-3.5, -4.9, e)"); j=s.index("suit(calI.ic, 'icI'",i)
s=s[:i]+" suit(telI[0], 'telIg', t, .23); suit(telI[1], 'telId', t, .23); "+s[j:]
s=s.replace("const u = t - C.I, e = k(m[2], -5.9, -.8); await joue(telI[0]","const u = t - C.I; await joue(telI[0]")
s=s.replace("0x0b3fae, iconeST(3)); monde.add(calD","0x0b3fae, iconeST(3.1)); monde.add(calD")
open(p,'w').write(s)
