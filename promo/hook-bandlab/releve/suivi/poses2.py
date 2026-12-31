from scipy.optimize import least_squares
PR=dict(telB=(-.15,-.25,0),icB=(.12,.35,0),icE=(-.2,0,0),carC=(-.17,-.3,-.15),telH=(-.2,.1,0))
import json,numpy as np,cv2
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation as Ro
O={k:{int(n):np.array(q) for n,q in v.items()} for k,v in json.load(open('quads.json')).items()}
f=640/np.tan(np.radians(19)); K=np.array([[f,0,360],[0,f,640],[0,0,1.]]); D=9.6/np.tan(np.radians(19))
def garde(k,a,b): O[k]={n:q for n,q in O[k].items() if a<=n<=b}
garde('telB',97,126); garde('icB',81,126)
O['telB'].update({81:np.array([[318,470],[557,448],[580,974],[331,974]]),84:np.array([[316,466],[565,440],[591,991],[329,993]])})
O['calD'].update({235:np.array([[143,535],[561,522],[570,1007],[137,1005]]),239:np.array([[126,518],[581,516],[583,1047],[109,1036]])})
O['calI'].update({496:np.array([[158,560],[533,568],[535,990],[146,987]])})
O['icF'].update({387:np.array([[112,512],[600,508],[603,1006],[110,998]]),397:np.array([[122,513],[602,512],[605,1008],[120,1000]])})
garde('telC',163,176); O['telC'].update({200:np.array([[206,383],[560,398],[522,1132],[147,1112]]),210:np.array([[206,381],[562,396],[523,1136],[145,1115]])})
S=dict(icA=(7.7,7.7,0,80),icJ=(7.7,7.7,539,585),icB=(4.9,4.9,81,162),telB=(4.8,9.9,81,162),telC=(4.9,9.9,163,213),carC=(4.6,9.5,177,213),calD=(6.94,7.84,235,282),icE=(2.5,2.5,283,344),telE=(5.14,10.6,283,304),icF=(6.6,6.6,345,399),telG=(5.15,10.4,400,425),telG2=(5.15,10.4,426,452),telH=(5.14,10.6,453,495),calI=(6.94,7.84,496,538),icK=(5.9,5.9,586,650))
R={}
for k,(w,h,a,b) in S.items():
    ob=np.array([[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]]); ks=sorted(O[k]); V=[];prev=None;er=[]
    pr=PR.get(k,(-.17,0,0)); mid=ks[len(ks)//2]
    def fit(n,x0,ref,w):
        q=O[k][n]
        def g(x):
            c=ob@Ro.from_euler('XYZ',x[3:]).as_matrix().T+x[:3]; z=D-c[:,2]; u=np.c_[360+f*c[:,0]/z,640-f*c[:,1]/z]
            return np.r_[(u-q).ravel(),w*(1+4*(k=='telB'))*(x[3:]-ref)]
        return least_squares(g,x0)
    d0=np.array(pr,float); q=O[k][mid]; c=q.mean(0); r=fit(mid,np.r_[(c[0]-360)/67,(640-c[1])/67,0,d0],d0,12); X={mid:r.x}
    for sens in (1,-1):
        p=r.x
        for n in (ks if sens>0 else ks[::-1]):
            if (n-mid)*sens<=0: continue
            r2=fit(n,p,np.array([d0[0],p[4],p[5]]),np.array([14,5,1])); p=r2.x; X[n]=p; 
    V=[X[n] for n in ks]
    V=np.array(V); g=np.arange(a,b+1); W=np.array([np.interp(g,ks,V[:,i]) for i in range(6)]).T
    dense=len(ks)>.8*(b-a)
    for i in range(6): W[:,i]=gaussian_filter1d(W[:,i],.6 if k in('icA','icJ') else 1.0,mode='nearest')
    R[k]=dict(a=a,v=W.round(4).tolist()); print(k,len(ks),'err',''); 
    for n in np.linspace(a,b,7).astype(int): print('   ',n,W[n-a].round(2))
for n,y in ((426,-1.38),(427,-1.08)): R['telG2']['v'][n-426][4]=y
json.dump(R,open('mouv.json','w'))
