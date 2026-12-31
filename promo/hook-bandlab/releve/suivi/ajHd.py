import sys; sys.path.insert(0,'/tmp'); from ajHc import *
W,H=4.866,9.892; R={}
for n,s in (('telH0',-1),('telH1',1)):
    if n=='telH0': m=np.array([-3.4,-1.55,-7.2,-.09,.385,.1]); 
    else: m=np.array([3.163,-1.491,-7.164,-.093,-.382,-.1])
    for it in range(3): m,r,k=ajuste(g(476),m,(W-.03,H-.03,.53),mode='trait',ports=(9,6,4,3,2.5) if it==0 else (3,2.5),seuil=10,masque=lambda S:occ(476,S,H2[476]),rappel=m.copy(),poids=(.3,.3,.15,40,40,40))
    print(n,'476',np.round(m,3).tolist(),'écart',round(float(r),3),k)
    # suivi de l'écran à partir de l'image 476
    f0=476; okP=lambda S:~occ(f0,S,H2[f0]); P,d=modele(f0,m,W,H,okP); print('points',len(P)); T={f0:[*map(float,m),0,len(P)]}
    b=(0,380,330,1230) if s<0 else (390,380,720,1230)
    for ns in (range(477,496),range(475,473,-1)):
        q=m
        for f in ns:
            o=une(f,q,P,d,b,.75)
            if o is None: print(f,'rien'); continue
            q=o[0]; T[f]=[*map(float,q),float(o[1]),o[2]]
    for f in sorted(T): print(f,np.round(T[f][:6],3).tolist(),round(T[f][6],2),T[f][7])
    R[n]=T
json.dump(R,open('/tmp/ajHd.json','w'))
