import cv2,numpy as np,sys
# corps du téléphone du plan B : bord droit, haut et bas, mesurés sur l'original et sur le nôtre
def rouge(im): im=cv2.GaussianBlur(im,(0,0),1).astype(np.float32); return im[...,2]
def bordD(r,y): # en venant de la droite : premier pixel sombre après le fond rouge
    v=r[y]; 
    for x in range(719,420,-1):
        if v[x]<.5*np.median(v[min(719,x+3):min(720,x+22)]) if x<700 else False: return x
    return np.nan
def bordH(r,x):
    v=r[:,x]
    for y in range(395,520):
        if v[y]<.5*np.median(v[y-22:y-3]): return y
    return np.nan
d=sys.argv[2] if len(sys.argv)>2 else '/tmp/im3'
for n in map(int,sys.argv[1].split(',')):
    L=[]
    for f in (f'/tmp/rh/{n:04d}.png',f'{d}/{n:04d}.jpg'):
        im=cv2.imread(f); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); r=rouge(im)
        L.append([np.nanmedian([bordD(r,y+k) for k in (-4,0,4)]) for y in (560,700,900)]+[np.nanmedian([bordH(r,x+k) for k in (-4,0,4)]) for x in (440,520)])
    o,p=np.array(L); print(n,'original',np.round(o,1),'nôtre',np.round(p,1),'écart',np.round(p-o,1))
