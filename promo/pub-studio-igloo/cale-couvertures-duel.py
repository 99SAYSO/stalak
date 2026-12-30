import sys; sys.path.insert(0,'/mnt/project-files/identite-instagram/sources')
import numpy as np, cale_reel as c
from PIL import Image
def diff(a): 
    bg=np.median(a[5:60,:].reshape(-1,3),0); return np.abs(a.astype(int)-bg).max(2)>70
def bords(a):
    m=diff(a); r=[]; h=a.shape[0]
    for x0,x1 in ((0,8),(c.W-8,c.W)):
        q=np.where(m[int(h*.7):int(h*.95),x0:x1].sum(1)>=4)[0]+int(h*.7); r.append((q.min()+q.max())/2)
    return r
c.bords=bords
c.haut_logo=lambda a:int(np.where(diff(a)[:int(a.shape[0]*.4),60:200].sum(1)>40)[0][0])
# noms donnés à la suite de la commande, dans l'ordre de /tmp/couv1.png, couv2.png… ; sans rien, les six premiers reels
N=sys.argv[1:] or ['same-hundred-dollars','six-months-six-minutes','same-release-day','the-real-music-video','same-seven-days','81-days']
O='/tmp/couvs/'; import os; os.makedirs(O,exist_ok=True)
L=[]
for i,n in enumerate(N):
    im=Image.open(f'/tmp/couv{i+1}.png'); a=np.asarray(im.resize((1080,round(im.height*1080/im.width)),Image.LANCZOS))
    b=c.cale(f'/tmp/couv{i+1}.png',f'{O}{i+1}-{n}-couverture.jpg',int(np.mean(bords(a)))-120); L.append(Image.fromarray(b).resize((540,960)))
p=Image.new('RGB',(1640,1930),'#888')
for i,b in enumerate(L): p.paste(b,((i%3)*550,(i//3)*970))
p.save('/tmp/couvs.jpg')
