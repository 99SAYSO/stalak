import sys; sys.path.insert(0,'/tmp'); from solG2 import *
HB={'telH':-5.245+.15,'telH0':-4.946+.14,'telH1':-4.946+.14,'telIg':-4.5+.13,'telId':-4.5+.13,'telK0':-4.4425+.13,'telK1':-4.4425+.13}
def mir2(q,L):
    e=[]
    for n,f,x,Y,v,m in L: w=np.array([[0,HB[n],0]])@rot(*m[3:]).T+m[:3]; N=np.array([0,1,-q[1]])/np.hypot(1,q[1]); d=(w-np.array([0,q[0],0]))@N; r=w-2*d[:,None]*N; s=D/(D-r[0,2]); e.append((960-r[0,1]*100*s)/1.5-Y)
    return np.array(e)
def barre2(f,x,Yp,h=26): # la barre est cherchée autour de la place prévue
    y0,y1=int(Yp-h),min(1279,int(Yp+h)); x0,x1=max(0,int(x-45)),min(720,int(x+45)); 
    if y1-y0<20: return None
    g=orig(f)[max(0,y0-20):y1,x0:x1].astype(float).sum(2); g=g.mean(1); g=g-gaussian_filter(g,22); p=gaussian_filter(g,2.2); p[:20]=-1e9; j=int(p.argmax()); return max(0,y0-20)+j,p[j]
for nom,G,Y0 in (('H1',[('telH',range(454,474,2))],-6.45),('H2',[('telH',range(477,496,2)),('telH0',range(477,496,2)),('telH1',range(477,496,2))],-7.75),('H2 milieu',[('telH',range(477,496,1))],-7.75),('I',[('telIg',range(512,537,3)),('telId',range(512,537,3))],-7.07),('K',[('telK0',range(604,649,4)),('telK1',range(606,649,4))],-6.75)):
    q=[Y0,0]
    for it in range(4):
        L=[]
        for n,F in G:
            for f in F:
                m=pose(n,f); w=np.array([[0,HB[n],0]])@rot(*m[3:]).T+m[:3]; s=D/(D-w[0,2]); x=(540+w[0,0]*100*s)/1.5; 
                if not 30<x<690: continue
                Yp=mir2(q,[(n,f,x,0,0,m)])[0]; b=barre2(f,x,Yp,[30,22,14,10][it]); 
                if b and b[1]>4: L.append((n,f,x,b[0],b[1],m))
        if len(L)<3: print(nom,'trop peu',len(L)); break
        z0=ls(lambda q:mir2((q[0],0),L),[q[0]],loss='soft_l1',f_scale=2); q=[z0.x[0],0]
    z=ls(mir2,q,args=(L,),loss='soft_l1',f_scale=2); print(nom,len(L),'b=0 : Y %.3f'%q[0],'médian',round(float(np.median(np.abs(mir2(q,L)))),1),np.round(mir2(q,L),0).astype(int).tolist(),'| libre Y %.3f b %.3f médian %.1f'%(*z.x,np.median(np.abs(z.fun))))
