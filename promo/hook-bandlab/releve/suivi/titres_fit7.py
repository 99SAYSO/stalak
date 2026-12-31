import sys,json; sys.path.insert(0,'/tmp'); import titres_fit6 as F
from titres_fit6 import *
# police : graisse et interlettrage fixés, largeur, corps et place libres ; départ : largeurs balayées
def meilleur(nom,t,G,S,fig=None):
    d=list(D[(nom,t)]); res=[]
    N,Y=lignes(nom,cache(nom)); y0,y1=Y[TXT[nom].index(t)]; Z=N[y0:y1,30:652]; b=Z>.5; xs=np.where(b[:,10:600].sum(0)>0)[0]+10; g,dr=xs[0]+30,xs[-1]+31
    H,W=Z.shape; Zf=cv2.GaussianBlur(Z,(0,0),2); essais=[]
    for w in np.linspace(62.5,124.5,13):
        f=police(G,float(w),400); L_=sum((f.getlength(t[i]) if ' ' in t[i:i+2] else f.getlength(t[i:i+2])-f.getlength(t[i+1]))/400+S for i in range(len(t)-1)); a=f.getbbox(t[0],anchor='ls')[0]/400; z=f.getbbox(t[-1],anchor='ls')[2]/400; corps=(dr-g)/(L_+z-a)
        for db in (-4,0,4):
            R=cv2.GaussianBlur(rendu(t,G,float(w),corps,S,g-a*corps-30,d[5]+db,H,W,y0),(0,0),2); essais.append((float(((R-Zf)**2).sum()),w,corps,g-a*corps,d[5]+db))
    e=min(essais); D[(nom,t)]=[G,e[1],e[2],S,e[3],e[4]]
    return fin(nom,t,False,G,S,fig)
if __name__=='__main__':
    G,S=float(sys.argv[2]),float(sys.argv[3])
    for nom in sys.argv[1].split(','):
        for i,t in enumerate(TXT[nom]):
            c,p=meilleur(nom,t,G,S,f'/tmp/v/der/fin-{nom}-{i}.png'); print(json.dumps([nom,t,round(c,4),*[round(float(v),2) for v in p]],ensure_ascii=False),flush=True)
