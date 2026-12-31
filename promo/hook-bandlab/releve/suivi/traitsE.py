import sys; sys.path.insert(0,'/tmp'); from ecranP import *; import json
e=3; C=[(229,48,85),(177,84,231),(231,204,5),(32,209,131),(48,150,229)]; T={}
for f in range(283,313):
    I=lui(f,e).astype(np.float32); r=[]
    for i in range(5):
        y=467.2+168.75*i; q=I[int((y+1)*e):int((y+6)*e),int(12*e):int(112*e),::-1].mean(0); c=np.array(C[i],float); d=np.sqrt(((q-c)**2).sum(1)); b=np.median(q[-8:],0); m=((q-b)@(c-b))/((c-b)@(c-b)); coul=d.min(); k=np.nonzero(m>.5)[0]
        ok=len(k)>20 and coul<60 and abs(12+k[0]/e-18.6)<3.5 and k[-1]-k[0]<len(k)+6 and b.max()<70
        r.append(round(float(12+(k[-1]+1)/e),1) if ok else None)
    T[f]=r; print(f,r)
json.dump(T,open('/tmp/traitsE.json','w'))
