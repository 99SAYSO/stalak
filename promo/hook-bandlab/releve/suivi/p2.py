s=open('poses.py').read()
a=s.index("    for n in sorted(ks,key"); b=s.index("    V=np.array(V)")
s=s[:a]+'''    pr=PR.get(k,(-.17,0,0)); mid=ks[len(ks)//2]
    def fit(n,x0,ref,w):
        q=O[k][n]
        def g(x):
            c=ob@Ro.from_euler('XYZ',x[3:]).as_matrix().T+x[:3]; z=D-c[:,2]; u=np.c_[360+f*c[:,0]/z,640-f*c[:,1]/z]
            return np.r_[(u-q).ravel(),w*(x[3:]-ref)]
        return least_squares(g,x0)
    d0=np.array(pr,float); q=O[k][mid]; c=q.mean(0); r=fit(mid,np.r_[(c[0]-360)/67,(640-c[1])/67,0,d0],d0,12); X={mid:r.x}
    for sens in (1,-1):
        p=r.x
        for n in (ks if sens>0 else ks[::-1]):
            if (n-mid)*sens<=0: continue
            r2=fit(n,p,np.array([d0[0],p[4],p[5]]),np.array([14,5,1])); p=r2.x; X[n]=p; 
    V=[X[n] for n in ks]
'''+s[b:]
s=s.replace("import json,","from scipy.optimize import least_squares\nPR=dict(telB=(-.15,-.25,0),icB=(.12,.35,0),icE=(-.2,0,0),carC=(-.17,-.3,-.15),telH=(-.2,.1,0))\nimport json,")
s=s.replace("S=dict(","garde('telC',163,176); O['telC'].update({200:np.array([[206,383],[560,398],[522,1132],[147,1112]]),210:np.array([[206,381],[562,396],[523,1136],[145,1115]])})\nS=dict(",1).replace("163,234)","163,213)")
s=s.replace("round(np.mean(er),2)","''")
s=s.replace("json.dump(R","for n,y in ((426,-1.38),(427,-1.08)): R['telG2']['v'][n-426][4]=y\njson.dump(R")
open('poses2.py','w').write(s)
