# le texte de fin de l'original (« January 21. Free. ») : masque propre puis ajustement largeur, graisse, corps, place, interlettrage
import cv2,numpy as np,sys,io
from PIL import Image,ImageDraw,ImageFont
V=np.min([cv2.imread('/tmp/rh/%04d.png'%n)[940:1070].min(2) for n in range(608,649)],0).astype(np.float32); fg=np.percentile(V[V>200],50); bg=np.median(V); Z=((V-bg)/(fg-bg)).clip(0,1); np.save('/tmp/v/der/finT.npy',Z); cv2.imwrite('/tmp/v/der/finT.png',(Z*255).astype(np.uint8))
ys,xs=np.where(Z>.5); print('encre',xs.min(),xs.max()+1,ys.min()+940,ys.max()+941,'fond',bg,'texte',fg)
