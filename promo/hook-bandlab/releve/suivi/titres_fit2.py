import sys,re,json,numpy as np,cv2
sys.path.insert(0,'/tmp'); from titres_fit import *
from scipy.optimize import least_squares
D={}
import glob
for f in glob.glob('/tmp/v/der/fit-*.txt'):
    for l in open(f):
        m=re.match(r'(\S+)\s+(.+?)\s+écart (\S+) wght (\S+) wdth (\S+) corps (\S+) esp (\S+)‰ x (\S+) base (\S+)',l)
        if m: D[(m[1],m[2].strip())]=[float(v) for v in m.groups()[3:]]
def fin(nom,txt,fixe=None):
    N,Y=lignes(nom,net(nom)); T=TXT[nom]; y0,y1=Y[T.index(txt)]; Z=N[y0:y1,30:652]; H,W=Z.shape; Zf=cv2.GaussianBlur(Z,(0,0),.6)
    wght,wdth,corps,esp,x,base=D[(nom,txt)]; 
    best=None
    for w0 in ((700,) if fixe else (wght,)):
      for dw in (0,6,-6):
        p0=np.array([ (w0-700)/40, (min(122,max(64,wdth+dw))-90)/3, corps*(1-dw*.004)/2, 0, x, base])
        def dec(p): return np.clip(700+p[0]*40,100,900),np.clip(90+p[1]*3,62,125),p[2]*2,p[3]*.004,p[4],p[5]
        def res(p):
            q=dec(p); q=(fixe,)+q[1:3]+(0.,)+q[4:] if fixe else q
            return (cv2.GaussianBlur(rendu(txt,*q[:4],q[4]-30,q[5],H,W,y0),(0,0),.6)-Zf).ravel()
        r=least_squares(res,p0,diff_step=None,method='trf',jac=lambda p: np.stack([(res(p+np.eye(6)[i]*.25)-res(p-np.eye(6)[i]*.25))/.5 for i in range(6)],1)+0,max_nfev=14)
        c=float((r.fun**2).sum()/(Zf**2).sum())
        if best is None or c<best[0]: best=(c,dec(r.x))
    return best
if __name__=='__main__':
    for nom in sys.argv[1].split(','):
        for t in TXT[nom]:
            if (nom,t) not in D: continue
            c,p=fin(nom,t); c7,p7=fin(nom,t,700)
            print(f'{nom:8} {t:18} libre {c:.4f} wght {p[0]:.0f} wdth {p[1]:.1f} corps {p[2]:.2f} esp {p[3]*1000:+.1f} x {p[4]:.2f} base {p[5]:.2f} | 700 : {c7:.4f} wdth {p7[1]:.1f} corps {p7[2]:.2f} x {p7[4]:.2f} base {p7[5]:.2f}',flush=True)
