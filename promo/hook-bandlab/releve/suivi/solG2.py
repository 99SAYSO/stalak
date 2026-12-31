# plan G2 : la barre blanche du bas de l'écran, vue dans le sol, donne la hauteur et la pente du miroir
import sys; sys.path.insert(0,'/tmp'); from cadres import *
from scipy.optimize import least_squares as ls
from scipy.ndimage import gaussian_filter
def barreS(f,x0,x1,y0=1100,y1=1276): # centre vertical de la barre claire dans la zone
    g=orig(f)[y0:y1,x0:x1].astype(float).sum(2); g=g-gaussian_filter(g,(40,40)); p=gaussian_filter(g,(2,8)); j=np.unravel_index(p.argmax(),p.shape); return x0+j[1],y0+j[0],p.max()
