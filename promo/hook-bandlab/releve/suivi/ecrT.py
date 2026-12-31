# ecrT.py : couleur du fond de l'écran du téléphone (zones sans texte), lui et nous
import sys; sys.path.insert(0,'/tmp'); from ecranP import *
e=1; d=sys.argv[1]
Z=dict(haut=(230,30,330,60),sous_titre=(420,120,560,180),avant_barre=(200,196,420,212),barre=(200,250,270,280),barre_d=(360,250,430,280),sous_barre=(300,316,560,332),rang1=(480,370,600,470),rang2=(130,540,250,640),bas=(300,1205,420,1240))
for f in (287,300,304):
    try: A=lui(f,e).astype(float); B=nous(f,d,e).astype(float)
    except Exception as x: print(f,x); continue
    print(f,' | '.join('%s %s > %s'%(n,tuple(int(round(v)) for v in A[y0:y1,x0:x1].reshape(-1,3).mean(0)[::-1]),tuple(int(round(v)) for v in B[y0:y1,x0:x1].reshape(-1,3).mean(0)[::-1])) for n,(x0,y0,x1,y1) in Z.items()))
