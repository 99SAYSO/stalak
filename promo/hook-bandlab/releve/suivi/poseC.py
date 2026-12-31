# téléphone gris (plan C) : pose retrouvée d'après ses bords visibles, avec le biais de mesure relevé sur nos propres images
import sys; sys.path.insert(0,'/tmp'); from bordC2 import *; import json
from scipy.optimize import least_squares
from concurrent.futures import ProcessPoolExecutor
D=9.6/np.tan(np.radians(19)); W,H,EP=9.9*.525,9.9,.495; rr=9.9*.075
def rot(a,b,c):
    ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    return np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])
def proj(m,P):
    Q=np.asarray(P,float)@rot(*m[3:6]).T+np.asarray(m[:3]); s=D/(D-Q[:,2]); return np.stack([(Q[:,0]*s*100+540)/1.5,(960-Q[:,1]*s*100)/1.5],1)
def sil(m,n):
    o=[]; seg={'g':([-W/2,-H/2+rr],[-W/2,H/2-rr]),'d':([W/2,-H/2+rr],[W/2,H/2-rr]),'h':([-W/2+rr,H/2],[W/2-rr,H/2]),'b':([-W/2+rr,-H/2],[W/2-rr,-H/2])}
    big=n>176
    for c,ts in (('g',(500,750,1000)),('h',(270,330)),('b',(210,250) if big else (240,450)),('d',(500,900))):
        for t in ts:
            v=[]
            for z in (-.0055,-.5005):
                a,b=proj(m,[[*seg[c][0],z],[*seg[c][1],z]])
                v.append(a[0]+(t-a[1])/(b[1]-a[1])*(b[0]-a[0]) if c in 'gd' else a[1]+(t-a[0])/(b[0]-a[0])*(b[1]-a[1]))
            o.append(min(v) if c in 'gh' else max(v))
    return np.array(o)
def mes(f,n):
    im=cv2.imread(f); return np.array(lis(im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA),n))
def orig(n): return mes(f'/tmp/rh/{n:04d}.png',n)
if __name__=='__main__':
    MV=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); a0=MV['telC']['a']; T=np.array(MV['telC']['v'],float); d=sys.argv[1]; L=eval(sys.argv[2])
    B=[]
    for n in L:
        p=mes(f'{d}/{n:04d}.jpg',n); B.append(p-sil(T[n-a0],n)); print(n,'biais',np.round(B[-1],1))
