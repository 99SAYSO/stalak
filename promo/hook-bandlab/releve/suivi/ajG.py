import sys; sys.path.insert(0,'/tmp'); from ajuste import *
def g(f): return cv2.GaussianBlur(orig(f),(0,0),.7).astype(np.float32).sum(2)/3
note=lambda S:(S[:,1]>985)&(S[:,1]<1070)&(S[:,0]<580)
# cotes de l'écran : on cherche la hauteur et le rayon qui donnent le plus petit écart sur G2 (bas visible)
def essai(SW,SH,R,F,nom): 
    e=[]
    for f in F: m,r,n=ajuste(g(f),depuis('telG',f),(SW,SH,R),masque=note); e.append((r,n))
    return np.nanmean([a for a,_ in e]),np.mean([b for _,b in e])
F=[437,440,443,446,449,452]
for SH in (9.4,9.6,9.7,9.8,9.9,10.0,10.1,10.3): print('G2 hauteur',SH,np.round(essai(4.89,SH,.33,F,'telG'),3))
