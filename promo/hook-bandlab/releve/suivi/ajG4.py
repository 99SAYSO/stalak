import sys; sys.path.insert(0,'/tmp'); from ajG2 import *
from scipy.ndimage import gaussian_filter1d
dim=(4.89,9.66,.27); V=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); R={}
for nom,a,b in (('telG',400,425),('telG2',426,452)):
    old=np.array([v[:6] for v in V[nom]['v']]); L=[]
    for f in range(a,b+1): m,r,n=ajuste(g(f),depuis('telG',f),dim,masque=note); L.append((*m,r,n)); print(f,np.round(m,3).tolist(),'écart',round(float(r),2),'points',n,'| ancien',np.round(old[f-a],3).tolist())
    R[nom]=L
json.dump(R,open('/tmp/ajG.json','w'),default=float)
