import sys; sys.path.insert(0,'/tmp'); from ajT import *
R=[]
for f in range(453,496):
    m0=depuis('telH2',f); m,r,n=ajuste(g(f),m0,(5.14,10.45,.55),mode='trait',ports=(8,5,3,2),seuil=12); R.append((f,*m,r,n)); c=np.array([[2.57,5.225],[-2.57,5.225],[-2.57,-5.225],[2.57,-5.225]])
    if f%2: print(f,np.round(m0,3).tolist(),'->',np.round(m,3).tolist(),round(float(r),2),n,'coins déplacés (px 720)',np.round(np.linalg.norm(px(m,c)-px(m0,c),axis=1),1))
json.dump(R,open('/tmp/ajH.json','w'),default=float)
