import sys; sys.path.insert(0,'/tmp')
from icD import *
I={int(k):np.array(v) for k,v in json.load(open('icE.json')).items()}; Q={int(k):np.array(v) for k,v in json.load(open('quads.json'))['telE'].items()}
def pr(p): 
    p=np.atleast_2d(p); z=D-p[:,2]; return np.c_[360+f*p[:,0]/z,640-f*p[:,1]/z]
def rig(n,s):
    k,cx,cy,cz,rx,a,b=s[:7]; i=I[n]; P=np.array([i[0]*k,i[1]*k,D-(D-i[2])*k]); r=R(rx,i[4]+a,i[5]+b); return r,P-r@np.array([cx,cy,cz])
def ecran(n,s,L): r,O=rig(n,s); return pr(np.atleast_2d(L)@r.T+O)
def rec(cx,cy,w,h,z): return np.array([[cx-w/2,cy+h/2,z],[cx+w/2,cy+h/2,z],[cx+w/2,cy-h/2,z],[cx-w/2,cy-h/2,z]])
obs=[]
def res(s,det=False):
    e=[];tel=s[7:11];en=s[11:15];pg=s[15:17];pd=s[17:19]
    def ajoute(nom,n,a,b,w=1): e.extend(((a-b)*w).ravel()); det and print(nom,n,np.round(a-b,1).tolist())
    for n in (284,287,290,294,297,300,304): ajoute('tel',n,ecran(n,s,rec(*tel,-.55)),Q[n],.7)
    ajoute('rideau',318,ecran(318,s,rec(0,0,6.05,8.9,0)),np.array([[164.5,553.7],[558.5,560.7],[557,1152],[146,1150]]))
    for n,q in ((294,[[124,413],[604,431],[602,523],[124,514]]),(318,[[110,406],[618.6,417],[617,520],[110,514]]),(326,[[109,406],[618.5,417],[615,520.5],[109,513.5]])): ajoute('enseigne',n,ecran(n,s,rec(*en,1.0)),np.array(q),.7)
    # poteaux : bords (extérieur, intérieur) à la hauteur 540 et 1080 environ, face avant z=.3
    for n,g in ((294,((134,129),(171,162),(551,551),(582,584))),(318,((118.6,110),(164,150),(559,558),(595,598)))):
        for x,(h,b) in zip((pg[0]-pg[1]/2,pg[0]+pg[1]/2,pd[0]-pd[1]/2,pd[0]+pd[1]/2),g):
            p=ecran(n,s,[[x,4.6,.3],[x,-3.6,.3]]); q=[np.interp(y,p[:,1],p[:,0]) for y in (545,1085)]; ajoute('poteau',n,np.array(q),np.array([h,b]),.5)
    return np.array(e)
s0=[.95,0,5.8,1.7,-.14,0,0, 0,0,4.5,9.3, 0,5.7,7.4,1.5, -3.2,.6,3.2,.6]
r=least_squares(res,s0,loss='soft_l1'); s=r.x; print(np.round(s,3).tolist(),'cout',round(r.cost,1)); res(s,True); np.save('rigE.npy',s)
