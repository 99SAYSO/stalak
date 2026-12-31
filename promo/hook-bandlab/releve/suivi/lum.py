# direction de la lumière de chaque plan : coin bas gauche de l'objet et coin bas gauche de son ombre (px de 720)
import sys; sys.path.insert(0,'/tmp'); from solP import *
def sol(px,py,Y,b): q=(960-1.5*py)/100; z=D*(q-Y)/(b*D+q); s=D/(D-z); return np.array([(px*1.5-540)/100/s,Y+b*z,z])
T=[('G2 432','telG2',432,[-2.59,-5.24,0],1,(-6.657,0),(215,1118)),('G2 440','telG2',440,[-2.59,-5.24,0],1,(-6.657,0),(225,1148)),('G2 450','telG2',450,[-2.59,-5.24,0],1,(-6.657,0),(290,1205)),
('I 525','calI',525,[-3.9,-4.135,0],1,(-7.665,.085),(160,1149)),('I 536','calI',536,[-3.9,-4.135,0],1,(-7.665,.085),(155,1152)),
('K 610','icK',610,[-2.95,-2.95,0],1.185,(-8.01,0),(230,1060)),('K 630','icK',630,[-2.95,-2.95,0],1.185,(-8.01,0),(235,1062)),('K 646','icK',646,[-2.95,-2.95,0],1.185,(-8.01,0),(270,1066)),
('D 276','calD',276,[-3.9,-4.135,0],1,(-6.862,0),(150,1142)),('D 264','calD',264,[-3.9,-4.135,0],1,(-6.862,0),(140,1135))]
for nom,n,f,p,k,(Y,b),(px,py) in T:
    w=monde(n,f,p,k); o=sol(px,py,Y,b); d=w-o; print(nom,'coin écran',[round(v) for v in ecr(w)],'coin',np.round(w,2).tolist(),'ombre',np.round(o,2).tolist(),'vers la lumière (hauteur 1)',np.round(d/d[1],2).tolist())
