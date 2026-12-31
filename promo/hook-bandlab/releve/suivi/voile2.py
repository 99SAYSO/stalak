import cv2,numpy as np
g=lambda n:cv2.GaussianBlur(cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32),(0,0),3).mean(2)
a,b,c=g(175),g(176),g(177)
print('fond : 176-175 (haut), 177-175 (bas)')
for y in range(320,1240,60): print(y,' '.join('%5.1f'%(b-a)[y,x] for x in (20,50,80,110,140,580,600,620,650,680,710)),' | ',' '.join('%5.1f'%(c-a)[y,x] for x in (20,50,80,110,140,580,600,620,650,680,710)))
# profil du voile sur la carte : fond sombre de l'en-tête et des cases, le long de deux lignes
i=cv2.imread('/tmp/rh/0176.png').astype(np.float32).max(2); m=cv2.erode(cv2.GaussianBlur(i,(0,0),.8),np.ones((13,13)))
print('colonne 360',[int(m[y,360]) for y in range(400,1120,20)]); print('colonne 200',[int(m[y,205]) for y in range(400,1120,20)]); print('ligne 640',[int(m[640,x]) for x in range(170,580,14)]); print('ligne 850',[int(m[850,x]) for x in range(160,580,14)])
