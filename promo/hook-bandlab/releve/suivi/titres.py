import cv2,numpy as np
# où sont les titres de l'original, image par image : bords à mi-hauteur de contraste
SEG=[('dont',0,52,0),('nonyet',53,80,0),('first',81,97,1),('get',98,126,1),('every',127,162,1),('then',163,175,0),('shot',176,213,0),('all',214,234,0),('because',235,241,1),('jan22',242,282,1),('studio',283,296,1),('behind',297,344,1),('bring',345,367,1),('trak',368,399,1),('presets',400,425,1),('rebuild',426,452,1),('studio2',453,495,1),('jan21',496,537,1),('okay',538,554,0),('now',555,577,0),('nowdel',578,585,0),('nowdel2',586,648,1)]
def L(n):
    im=cv2.imread('/tmp/rh/%04d.png'%n).astype(np.float32); return im
def masque(im,clair):
    # texte blanc : le plus petit des trois canaux ; texte noir : 255 moins le plus grand
    return im.min(2) if clair else 255-im.max(2)
def bornes(m,s):
    b=m>s; ys=np.where(b[80:420,20:660].sum(1)>1)[0]; xs=np.where(b[80:420,20:660].sum(0)>1)[0]
    return (xs[0]+20,xs[-1]+20,ys[0]+80,ys[-1]+80) if len(xs) and len(ys) else None
if __name__=='__main__':
    for nom,a,b,c in SEG:
        print(nom)
        for n in list(range(a,min(b+1,a+7)))+[b]:
            m=masque(L(n),c); s=(m[90:420,30:650].max()*.5+ (np.median(m[90:420,30:650]))*.5); print('  ',n,'max',int(m[90:420,30:650].max()),'fond',int(np.median(m[90:420,30:650])),bornes(m,s))
