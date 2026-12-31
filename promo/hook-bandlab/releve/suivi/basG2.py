# bas du téléphone du plan « We CUT » : jamais vu avant 448 chez lui (caché par la note), son reflet montre un bord sombre
import cv2,numpy as np,sys; sys.path.insert(0,'/tmp'); from cadres import *
P='/home/user/stalak/promo/hook-bandlab/assets/cadres/G2.png'; import os,shutil
if not os.path.exists('/tmp/G2-avant.png'): shutil.copy(P,'/tmp/G2-avant.png')
i=cv2.imread('/tmp/G2-avant.png').astype(np.float32); PT,N=tour(4.89,9.66,.27); w=np.clip((-N[:,1]-.25)/.5,0,1); w=w*w*(3-2*w); L=44
for k in range(27):
    f=426+k; a=np.interp(f,[426,446,449],[1,1,0]); t=i[k*L:(k+1)*L]; fonce=np.array([150,58,14.]) ; an=t[:5]*.55+np.array([190,96,34.])*.45; fl=np.tile(fonce,(L-5,236,1)); q=np.concatenate([an,fl]); m=(w*a)[None,:,None]; i[k*L:(k+1)*L]=t*(1-m)+q*m
cv2.imwrite(P,np.clip(i,0,255).astype(np.uint8))
