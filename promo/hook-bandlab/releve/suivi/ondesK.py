import sys; sys.path.insert(0,'/tmp'); from ecranP import *; from portE import pose
e=3; c=np.array((229,150,48.)); w=np.array([252,250,250.])-c; FR=(296,298,300,302,304,306,308,309,310,311,312)
I=[]
for f in FR:
    u=cv2.GaussianBlur(lui(f,e),(0,0),.5).astype(np.float32)
    # partie cachée par la note : y écran < 1093
    Y=np.arange(1280*e); P=np.stack([np.full(Y.size,.9*SX),(H/2-(Y+.5)/(1280*e)*H)*SY,np.full(Y.size,Z)],1)@RT.T+OF; R,t=pose(f); Q=P@R.T+t; s=D/(D-Q[:,2]); y=(960-Q[:,1]*100*s)/1.5; u[y<1063]=np.nan; I.append(u); print(f,'visible à partir de',round(float(Y[y>=1063][0]/e),1),end=' ')
print(); I=np.array(I); A=np.nanmedian(I,0)
y0=1027.2; print('bas du bloc'); q=A[int(1120*e):int(1185*e),int(360*e):int(560*e)].mean(1); print([ (1120+k//e,tuple(int(v) for v in q[k][::-1])) for k in range(0,len(q),9)])
print('bords x',[ (x,tuple(int(v) for v in A[int(1158*e):int(1162*e),int(x*e)][...,::-1].mean(0))) for x in (318,320,322,324,326,328,598,600,602,604,606,608)])
S=A[int(1122*e):int(1160*e),int(326*e):int(604*e)]; m=((S-c)@w)/(w@w); np.save('/tmp/keys.npy',m); r=m[:int(9*e)].mean(0); 
print('profil',' '.join('%d'%(100*v) for v in r[::4]))
k=np.arange(0,36); best=max(((sum(r[np.clip(((x0-326+j*p)*e).astype(int),0,len(r)-1)].sum()-r[np.clip(((x0-326+(j+.5)*p)*e).astype(int),0,len(r)-1)].sum() for j in [np.arange(0,int((600-x0)/p))])),x0,p) for x0 in np.arange(332,342,.25) for p in (7.4,7.5,7.564,7.65)); print('x0, pas',best)
print('-----'); x0=337.4; yc=1110.2; S=A[int(1112*e):int(1160*e),int(326*e):int(604*e)]; m=((S-c)@w)/(w@w); G=m-np.nanmedian(m[-int(8*e):],0)[None]*0; res=[]
for k in range(35):
    j=(x0-326+k*7.564)*e; q=G[:,max(0,int(round(j-1.1*e))):int(round(j+1.1*e))+1].mean(1); q=np.where(np.isnan(q),np.nanmax(q[:12]) if np.isfinite(q[:12]).any() else 0,q); pk=.72; res.append(round(2*(1112-yc+float(np.clip(q,0,None)[:int(44*e)].sum())/e/pk)))
print('hauteurs lues',res)
