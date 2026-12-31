# forme du coin du téléphone gris : hauteur du bord pour chaque x, chez lui et chez nous (redressé par la pente)
import sys; sys.path.insert(0,'/tmp'); from bordC import *
n=int(sys.argv[1]); 
for f in (f'/tmp/rh/{n:04d}.png',f'/tmp/n1/{n:04d}.jpg'):
    im=cv2.imread(f); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); g=cv2.GaussianBlur(im,(0,0),.6).astype(np.float32).max(2)
    H=[(x,330+c) for x in range(180,570,10) if (c:=cherche(g[330:700,x],170,4)) is not None]; B=[(x,1180-c) for x in range(140,560,10) if (c:=cherche(g[800:1181,x][::-1],170,4)) is not None]
    G=[(y,60+c) for y in range(390,1130,20) if (c:=cherche(g[y,60:500],170,4)) is not None]; Dd=[(y,700-c) for y in range(390,1130,20) if (c:=cherche(g[y,200:701][::-1],170,4)) is not None]
    print('haut',' '.join('%d:%.1f'%p for p in H)); print('bas',' '.join('%d:%.1f'%p for p in B)); print('gauche',' '.join('%d:%.1f'%p for p in G)); print('droite',' '.join('%d:%.1f'%p for p in Dd))
