import sys; sys.path.insert(0,'/tmp'); from ecranP import *
e=3
L1=np.median(np.stack([lui(f,e) for f in (296,298,300,302)]),0).astype(np.float32); L0=np.median(np.stack([lui(f,e) for f in (288,290,292)]),0).astype(np.float32); N1=nous(300,'/tmp/n6',e).astype(np.float32); N0=nous(292,'/tmp/n6',e).astype(np.float32)
np.save('/tmp/L1.npy',L1); np.save('/tmp/L0.npy',L0); np.save('/tmp/N1.npy',N1); np.save('/tmp/N0.npy',N0)
def boite(I,x0,y0,x1,y1,c,seuil=.5): # boîte de la forme de couleur c (RGB) dans la zone ; bords à mi-hauteur
    R=I[int(y0*e):int(y1*e),int(x0*e):int(x1*e),::-1]; c=np.array(c,float); fond=np.median(np.concatenate([R[:3].reshape(-1,3),R[-3:].reshape(-1,3)]),0); d=c-fond; m=((R-fond)@d)/(d@d); m=np.clip(m,0,1)
    px=m.max(0); py=m.max(1); 
    def b(p):
        k=np.nonzero(p>seuil)[0]
        if len(k)<2: return np.nan,np.nan
        a,z=k[0],k[-1]; ha=a-(p[a]-seuil)/max(p[a]-p[a-1],1e-3) if a>0 else a; hz=z+(p[z]-seuil)/max(p[z]-p[z+1],1e-3) if z<len(p)-1 else z; return (ha+.5)/e,(hz+.5)/e
    X=b(px); Y=b(py); return np.array([x0+X[0],y0+Y[0],x0+X[1],y0+Y[1]])
B=(239,237,242); np.set_printoptions(precision=1,suppress=True)
def dis(nom,l,n): print('%-14s'%nom,'lui',l,'nous',n,' écart',l-n,' larg %.3f haut %.3f'%((l[2]-l[0])/(n[2]-n[0]),(l[3]-l[1])/(n[3]-n[1])))
if __name__=='__main__':
    dis('Studio 292',boite(L0,20,70,520,205,B),boite(N0,20,70,520,205,B)); dis('9:41',boite(L0,30,5,140,45,B),boite(N0,30,5,140,45,B)); dis('heure droite',boite(L0,455,5,600,50,B),boite(N0,455,5,600,50,B))
    dis('lecture',boite(L1,120,225,200,302,B),boite(N1,120,225,200,302,B)); dis('carré',boite(L1,270,228,350,300,B),boite(N1,270,228,350,300,B)); dis('rond',boite(L1,430,228,505,302,(234,56,75)),boite(N1,430,228,505,302,(234,56,75)))
    C=[('Vocals','#e62d4f',138,330),('Adlibs','#af50e4',268,305),('Beat','#e4cd04',125,484),('Bass','#22d38c',202,378)]
    for i,(n,c,a,w) in enumerate(C):
        y=355+i*169.6; c=[int(c[k:k+2],16) for k in (1,3,5)]
        dis(n,boite(L1,5,y+8,125,y+48,B),boite(N1,5,y+8,125,y+48,B)); 
        for q,(u,v) in (('carrés',(y+50,y+105)),): dis('  carrés',boite(L1,4,u,108,v,(58,59,72)),boite(N1,4,u,108,v,(48,49,60)))
        dis('  trait',boite(L1,4,y+104,108,y+130,c),boite(N1,4,y+104,108,y+130,c)); r=lambda I: boite(I,a-14,y+30,min(619,a+w+12),y+155,c); dis('  bloc',r(L1),r(N1))
        t=lambda I: boite(I,a-10,y-14,min(619,a+w+12),y+20,c,.35); dis('  haut',t(L1),t(N1))
