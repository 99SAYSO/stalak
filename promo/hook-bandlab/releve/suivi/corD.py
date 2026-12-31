import sys; sys.path.insert(0,'/tmp')
import cv2,numpy as np,json,math,io,contextlib
D=27.88; F='/home/user/stalak/promo/hook-bandlab/assets/mouv.json'
def R(a,b,c):
    ca,sa,cb,sb,cc,sc=math.cos(a),math.sin(a),math.cos(b),math.sin(b),math.cos(c),math.sin(c)
    return np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])
def proj(m,P,p=.35):
    r=R(*m[3:6]); q=r@np.array(P,float)+np.array(m[:3])-r@np.array([0,0,p]); s=D/(D-q[2]); return (540+100*s*q[0])/1.5,(960-100*s*q[1])/1.5
def bar(m):
    g=[proj(m,(-3.85,4.35,z)) for z in (.45,-.45)]; d=[proj(m,(3.85,4.35,z)) for z in (.45,-.45)]; h=[proj(m,(x,4.85,z)) for x in (-3.6,3.6) for z in (.45,-.45)]
    return min(h,key=lambda a:a[1])[1],min(a[0] for a in g),max(a[0] for a in d)
exec(open('barD.py').read().split("m=json")[0])
M=json.load(open(F)); c=M['calD']; a=c['a']
if __name__=='__main__':
    e=[]
    for n in (239,240,242,244,246,248,250,252,254,256,258,264,270,276,281):
        if n in(264,265): pass
        q=barre('n',n); b=bar(c['v'][n-a]); e.append([q[i]-b[i] for i in range(3)]); print(n,[round(float(z),1) for z in e[-1]])
