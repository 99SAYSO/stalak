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
S=dict(icA=(7.7,7.7,0,80),icJ=(7.7,7.7,539,585),icB=(4.9,4.9,81,162),telB=(4.8,9.9,81,162),telC=(4.8,9.9,163,234),carC=(4.84,8.34,177,213),calD=(6.94,7.84,235,282),icE=(2.5,2.5,283,344),telE=(5.14,10.6,283,304),icF=(6.6,6.6,345,399),telG=(5.04,10.4,400,425),telG2=(5.04,10.4,426,452),telH=(5.14,10.6,453,495),calI=(6.94,7.84,496,538),icK=(5.9,5.9,586,650))
R={}
for k,(w,h,a,b) in S.items():
    ob=np.array([[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]]); ks=sorted(O[k]); V=[];prev=None;er=[]
    for n in sorted(ks,key=lambda n:abs(n-ks[len(ks)//2])) if 0 else ks:
        ok,rv,tv,e=cv2.solvePnPGeneric(ob,O[k][n].astype(float),K,None,flags=cv2.SOLVEPNP_IPPE)
        C=[]
        for r,t,x in zip(rv,tv,e):
            r,t=cv2.solvePnPRefineLM(ob,O[k][n].astype(float),K,None,r,t); m=cv2.Rodrigues(r)[0]; m=np.diag([1,-1,-1])@m; p=np.array([t[0,0],-t[1,0],D-t[2,0]])
            C.append((float(x[0]) if np.ndim(x) else float(x),Ro.from_matrix(m).as_euler('XYZ'),p))
        C.sort(key=lambda c:c[0]); c=C[0]
        if prev is not None and C[1][0]<C[0][0]+2.5: c=min(C,key=lambda c:np.abs(c[1]-prev).sum())
        prev=c[1]; er.append(c[0]); V.append([*c[2],*c[1]])
    V=np.array(V); g=np.arange(a,b+1); W=np.array([np.interp(g,ks,V[:,i]) for i in range(6)]).T
    dense=len(ks)>.8*(b-a)
    for i in range(6): W[:,i]=gaussian_filter1d(W[:,i],.6 if k in('icA','icJ') else 1.0,mode='nearest')
    R[k]=dict(a=a,v=W.round(4).tolist()); print(k,len(ks),'err',round(np.mean(er),2)); 
    for n in np.linspace(a,b,7).astype(int): print('   ',n,W[n-a].round(2))
json.dump(R,open('mouv.json','w'))
