import cv2,json,sys,numpy as np
O=json.load(open('quads.json')); L=[]
for a in sys.argv[2:]:
    nom,n=a.split(':'); im=cv2.imread(f'rh/{int(n):04d}.png')
    for k in nom.split('+'):
        if n in O[k]: cv2.polylines(im,[np.array(O[k][n]).round().astype(int)],True,(0,255,0),3)
    cv2.putText(im,a,(10,330),0,1.2,(0,255,0),3); L.append(cv2.resize(im[280:1240],(240,320)))
c=8; L+= [np.zeros_like(L[0])]*(-len(L)%c); cv2.imwrite(sys.argv[1],np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]))
