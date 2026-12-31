# pose des téléphones à filet clair (H, I, K, E) : ajT.py nom SW SH R images... ; dims = milieu du filet
import sys; sys.path.insert(0,'/tmp'); from ajuste import *
def g(f): i=orig(f).astype(np.float32); return cv2.GaussianBlur(np.minimum(i.min(2)*1.0+0*i.max(2),255),(0,0),.6) # le filet est presque gris : son canal le plus faible est haut
def noteH(f):
    return None
if __name__=='__main__':
    n=sys.argv[1]; dim=[float(v) for v in sys.argv[2:5]]; F=[int(v) for v in sys.argv[5:]]
    for SH in (dim[1]-.2,dim[1]-.1,dim[1],dim[1]+.1,dim[1]+.2):
        e=[ajuste(g(f),depuis(n,f),(dim[0],SH,dim[2]),mode='trait',ports=(8,5,3,2),seuil=12) for f in F]; print(n,'SH',round(SH,2),'écart',np.round(np.nanmean([a[1] for a in e]),3),'points',np.round(np.mean([a[2] for a in e]),1))
