import numpy as np
def contour(W,H,R):
    P=[]; a,b=W/2,H/2
    for cx,cy,t0 in ((a-R,b-R,0),(-a+R,b-R,90),(-a+R,-b+R,180),(a-R,-b+R,270)):
        for t in np.linspace(t0,t0+90,14): P.append((cx+R*np.cos(np.radians(t)),cy+R*np.sin(np.radians(t))))
    return np.array(P+[P[0]])
