# trouve la largeur et la graisse d'Archivo d'un petit texte posé en biais : essaie une grille de polices et recale chacune sur l'image
import cv2,numpy as np,io,sys,os
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from concurrent.futures import ProcessPoolExecutor
def police(g,w):
    p='/tmp/pol/a-%d-%d.ttf'%(w,g)
    if not os.path.exists(p): f=instancer.instantiateVariableFont(TTFont('/tmp/ref/Archivo.ttf'),{'wght':g,'wdth':w}); f.save(p+'.%d'%os.getpid()); os.replace(p+'.%d'%os.getpid(),p)
    return p
CAP=.686 # hauteur de capitale d'Archivo (em)
def essai(a):
    n,txt,x0,y0,x1,y1,cap,g,w=a; H=120; F=ImageFont.truetype(police(g,w),int(H/CAP)); L=F.getlength(txt); M=Image.new('L',(int(L)+80,H*2),0); ImageDraw.Draw(M).text((40,int(H*1.45)),txt,font=F,fill=255,anchor='ls'); M=np.asarray(M,np.float32)/255
    q=cv2.imread(n if isinstance(n,str) else '/tmp/rh/%04d.png'%n).astype(np.float32).mean(2); Z=3; pad=6; X0,X1=int(min(x0,x1)-pad-4),int(max(x0,x1)+pad+4); Y0,Y1=int(min(y0,y1)-cap*1.45-pad),int(max(y0,y1)+cap*.45+pad); r=cv2.resize(q[Y0:Y1,X0:X1],None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC)
    if a[-1] is None: pass
    r=(r-np.median(r)); s=1 if abs(r.max())>abs(r.min()) else -1; r=(r*s).clip(0); r=(r/np.percentile(r,99.5)).clip(0,1).astype(np.float32)
    # matrice : image (agrandie) -> texte
    u=np.array([x1-x0,y1-y0],float); B=np.array([[u[0]/L,-u[1]/L*0-0],[u[1]/L,cap/H]]); B=np.array([[u[0]/L,-(u[1]/L)*(cap/H)/(u[0]/L)],[u[1]/L,cap/H]]); T=np.zeros((2,3)); T[:,:2]=B*Z; T[:,2]=np.array([(x0-X0)*Z,(y0-Y0)*Z])-T[:,:2]@[40,int(H*1.45)]
    best=-1
    for sig in (5,2):
        t=cv2.GaussianBlur(M,(0,0),max(1,sig/ (abs(T[0,0])))) ; I=cv2.GaussianBlur(r,(0,0),sig*.6)
        Ti=cv2.invertAffineTransform(T).astype(np.float32) # image -> texte
        try: cc,W=cv2.findTransformECC(I,t,Ti,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,60,1e-5),None,1)
        except cv2.error: return (-1,g,w,None)
        T=cv2.invertAffineTransform(W); best=cc
    # corps apparent (px 720 par em) et approche horizontale / verticale
    ex=np.hypot(T[0,0],T[1,0])/Z*F.size; ey=np.hypot(T[0,1],T[1,1])/Z*F.size; o=T@np.array([40,int(H*1.45),1.])/Z+[X0,Y0]
    return (round(float(best),4),g,w,(round(float(ex),2),round(float(ey),2),round(float(ex/ey),3),[round(float(v),1) for v in o]))
def cherche(nom,cas,G=(600,700,800,900),W=(88,100,112,125)):
    with ProcessPoolExecutor(4) as P: R=sorted(P.map(essai,[(*cas,g,w) for g in G for w in W]),key=lambda t:-t[0])
    print(nom,cas[1],*R[:4],sep='\n   ',flush=True)
if __name__=='__main__':
    for i,c in enumerate(eval(open(sys.argv[1]).read())): cherche(*c)
