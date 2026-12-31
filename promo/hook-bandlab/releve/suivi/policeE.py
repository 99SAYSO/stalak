# policeE.py : largeur, graisse et corps des textes de l'écran du téléphone (plan E)
import sys; import numpy as np,cv2; from PIL import Image,ImageDraw,ImageFont; from fontTools.ttLib import TTFont
from scipy.optimize import minimize
print([(a.axisTag,a.minValue,a.maxValue) for a in TTFont('/tmp/ref/Archivo.ttf')['fvar'].axes]); AX=[a.axisTag for a in TTFont('/tmp/ref/Archivo.ttf')['fvar'].axes]
e=3; L1=np.load('/tmp/L1.npy'); L0=np.load('/tmp/L0.npy')
def ink(I,x0,y0,x1,y1):
    R=I[int(y0*e):int(y1*e),int(x0*e):int(x1*e)].mean(2); lo=np.median(R); hi=np.percentile(R,97); return np.clip((R-lo)/(hi-lo),0,1)
cache={}
def rendu(s,wd,wg,corps,x,y,x0,y0,w,h,fl): # texte posé en (x, y ligne de base), toile (w,h) à l'échelle e, dessiné 2x plus grand
    F=ImageFont.truetype('/tmp/ref/Archivo.ttf',200); F.set_variation_by_axes([{'wght':wg,'wdth':wd}[t] for t in AX]); k=(s,round(wd,2),round(wg)); 
    if k not in cache: im=Image.new('L',(int(F.getlength(s))+80,320),0); ImageDraw.Draw(im).text((40,240),s,font=F,fill=255,anchor='ls'); cache[k]=np.array(im,np.float32)/255
    g=cache[k]; q=corps*e/200; M=np.array([[q,0,(x-x0)*e-40*q],[0,q,(y-y0)*e-240*q]],np.float32); o=cv2.warpAffine(cv2.GaussianBlur(g,(0,0),max(.3,.45/q)),M,(w,h),flags=cv2.INTER_LINEAR); return cv2.GaussianBlur(o,(0,0),fl)
def ajuste(I,s,zone,x,y,corps,WD,WG,fl=2.):
    R=ink(I,*zone); h,w=R.shape; best=None
    for wg in WG:
        for wd in WD:
            f=lambda v: float(((rendu(s,wd,wg,v[2],v[0],v[1],zone[0],zone[1],w,h,abs(v[3]))-R)**2).mean())
            r=minimize(f,[x,y,corps,fl],method='Nelder-Mead',options=dict(xatol=.02,fatol=1e-7,maxiter=160,initial_simplex=np.array([[x,y,corps,fl],[x+2,y,corps,fl],[x,y+2,corps,fl],[x,y,corps*1.03,fl],[x,y,corps,fl*1.4]])))
            if best is None or r.fun<best[0]: best=(r.fun,wd,wg,r.x.round(2))
    print('%-8s'%s,'écart %.5f largeur %s graisse %s x,y,corps,flou %s'%best); return best
if __name__=='__main__':
    ajuste(L0,'Studio',(30,90,430,196),39,182,113,(90,92,94,96,98,100),(750,820,900),3.)
    for i,(n,c) in enumerate((('Vocals',.88),('Adlibs',.88),('Beat',.88),('Bass',.88))): y=355+i*169.6; yy=(392,561,729.5,898)[i]; ajuste(L1,n,(12,yy-26,110,yy+8),19,yy,24,(84,88,92,96,100),(600,700,800,900),2.)
