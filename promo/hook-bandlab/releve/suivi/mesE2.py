import sys; sys.path.insert(0,'/tmp'); from ecranP import *
e=3; FR=(284,288,292,296,300,304,308); U={f:lui(f,e).astype(np.float32) for f in FR}; N={f:nous(f,'/tmp/n6',e).astype(np.float32) for f in (284,300)}
def col(I,x,y,r=3): q=I[int((y-r)*e):int((y+r)*e),int((x-r)*e):int((x+r)*e),::-1].reshape(-1,3); return tuple(int(v) for v in np.median(q,0))
def bord(p,s0,seuil=.5): # passages à mi-hauteur entre p[0] et p[-1]
    p=(p-p[0])/(p[-1]-p[0]+1e-6); k=np.nonzero(p>seuil)[0][0]; return s0+(k-(p[k]-seuil)/max(p[k]-p[k-1],1e-6)+.5)/e
def vert(I,x0,x1,ya,yb,c=None): q=I[int(ya*e):int(yb*e),int(x0*e):int(x1*e)].reshape(int(yb*e)-int(ya*e),-1,3).mean((1,2)); return bord(q,ya)
K=[('Vocals',300,142,469),('Adlibs',470,270,573),('Beat',300,130,608),('Bass',480,206,579)]
for i,(n,x,a,b) in enumerate(K):
    y=354.6+168.8*i; r=[]
    for f in (296,300,304) if i else (294,296,300):
        I=U.get(f); I=I if I is not None else lui(f,e).astype(np.float32); d=lambda I: (round(vert(I,x,x+60,y-8,y+7),1),round(vert(I,x,x+60,y+18,y+36),1),round(vert(I,x,x+60,y+130,y+150),1)); r.append(d(I))
    print(n,'haut, fin du bandeau, bas : lui',r,'nous',d(N[300]) ,'couleurs lui',col(U[304 if i else 296],a+12,y+45),col(U[304 if i else 296],a+12,y+14),'nous',col(N[300],a+12,y+45),col(N[300],a+12,y+14))
print('carrés',[col(U[300],37,429.7+168.8*i,8) for i in range(4)],'nous',[col(N[300],31,431+169.6*i,8) for i in range(4)],'2e',[col(U[300],82,429.7+168.8*i,8) for i in range(4)])
print('rond',{f:col(U[f],467,263,8) for f in (284,288,292,296,300)},'nous',col(N[284],466,265,8),col(N[300],466,265,8)); print('blanc carré',{f:col(U[f],311,263,8) for f in (284,300)},'nous',col(N[284],310,265,8)); print('titre',col(U[288],270,150,2),'étiquette')
# traits : longueur image par image
def trait(I,i,c): q=I[int((468+168.8*i)*e):int((473+168.8*i)*e),int(12*e):int(110*e),::-1].mean(0); c=np.array(c,float); b=np.median(q[-6:],0); m=((q-b)@(c-b))/((c-b)@(c-b)); k=np.nonzero(m>.5)[0]; return (round(12+k[0]/e,1),round(12+k[-1]/e,1)) if len(k) else None
C=[(230,45,79),(175,80,228),(228,205,4),(34,211,140)]
for i in range(4): print('trait',i,{f:trait(U[f],i,C[i]) for f in FR if not (i==0 and f>300)},'nous',trait(N[300],i,C[i]))
# barre de lecture
def lect(I,y): q=I[int((y-6)*e):int((y+6)*e),int(200*e):int(430*e)].mean((0,2)); g=q-.5*(np.roll(q,14)+np.roll(q,-14)); g[:16]=0; g[-16:]=0; i=int(g.argmax()); k=slice(i-7,i+8); w=np.clip(g[k]-g[i]*.3,0,None); return round(float(200+((np.arange(i-7,i+8)+.5)*w).sum()/w.sum()/e),1)
for f in range(284,312,2): I=lui(f,e).astype(np.float32); print(f,[lect(I,y) for y in (335,342,514,683,1185)],end=' ')
print(); print('nous',{f:[lect(N[f],y) for y in (342,514,683,1185)] for f in N})
