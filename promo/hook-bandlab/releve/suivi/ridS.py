import sys; sys.path.insert(0,'/tmp'); from ridE import *
F=list(range(324,344,2)); I=np.median(np.stack([carte(f) for f in F]),0).astype(np.float32); cv2.imwrite('/tmp/v/ridmed.png',I); k=100; yy=lambda Y:int(round((5.6-Y)*k)); xx=lambda X:int(round((X+3.2)*k))
G=I[...,1]; p=I[:,xx(-2.8):xx(-1.7)].mean(1)  # profil à gauche, BGR
# lignes : minimum local fort du vert
g=p[:,1]; d=cv2.GaussianBlur(g.reshape(-1,1),(1,1),0).ravel(); L=[y for y in range(60,1000) if d[y]==d[max(0,y-20):y+21].min() and d[y]<d[max(0,y-9)]-18 and d[y]<d[min(1019,y+9)]-18]
print('lignes sombres Y',[round(5.6-(y+.5)/k,3) for y in L],'écarts',np.diff([5.6-y/k for y in L]).round(3).tolist())
for y in L[2:5]: print('coupe autour',[p[y+j][::-1].astype(int).tolist() for j in range(-8,12)])
print('corps (milieu de lame), colonne gauche :',[(round(5.6-(y+34)/k,2),p[y+34][::-1].astype(int).tolist()) for y in L if y+34<1019])
print('bords du rideau, ligne Y=2.5 :',[(round(-3.2+x/k,2),I[yy(2.5),x][::-1].astype(int).tolist()) for x in list(range(0,30,2))+list(range(610,640,2))])
