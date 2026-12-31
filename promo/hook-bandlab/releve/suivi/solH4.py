# H2 : barres reflétées lues à l'œil sur la planche contrastée ; I : barre, page du calendrier, coin de l'ombre
import sys; sys.path.insert(0,'/tmp'); from solP import *
B={'telH':(-5.095,1),'telH0':(-4.806,1.0645),'telH1':(-4.806,1.0645)}
P=[('telH',476,1144),('telH',478,1157),('telH0',478,1161),('telH1',478,1176),('telH',480,1139),('telH0',480,1147),('telH1',480,1156),('telH',484,1127),('telH0',484,1141),('telH1',484,1145),('telH',492,1127),('telH0',492,1144),('telH1',492,1136)]
def e(q,k=None): return np.array([ecr(refl(monde(n,f,[0,B[n][0],0],B[n][1] if (k is None or n=='telH') else k),q[0],q[1]))[1]-y for n,f,y in P])
z=ls(e,[-7,.1],loss='soft_l1',f_scale=3); print('H2 Y %.3f b %.3f'%tuple(z.x),np.round(e(z.x)).astype(int).tolist())
for k in (1,1.03,1.0645,1.1): z=ls(lambda q:e(q,k),[-7,.1],loss='soft_l1',f_scale=3); print(' k',k,'Y %.3f b %.3f coût %.1f'%(*z.x,z.cost),np.round(e(z.x,k)).astype(int).tolist())
# I
def eI(q):
    Y,b=q; r=[ecr(refl(monde('telIg',f,[0,-4.37,0],1.185),Y,b))[1]-y for f,y in ((519,1158),(525,1157),(531,1155),(537,1153))]
    r+=[ecr(refl(monde('calI',f,[.2,-3.9,0]),Y,b))[1]-y for f,y in ((525,1270),(536,1274))]
    d=np.array([-.62,1,.95]); N=np.array([0,1,-b])
    for f,px,py in ((525,160,1149),(536,155,1152)): w=monde('calI',f,[-3.9,-4.135,0]); t=(w@N-Y)/(d@N); x,y=ecr(w-t*d); r+=[(x-px)*.5,y-py]
    return np.array(r)
z=ls(eI,[-7.8,.05],loss='soft_l1',f_scale=3); print('I Y %.3f b %.3f'%tuple(z.x),np.round(eI(z.x)).astype(int).tolist())
