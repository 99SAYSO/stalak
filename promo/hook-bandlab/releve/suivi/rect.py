# icône redressée à plat (d'après sa pose relevée) : original et nous, pour comparer les bords
import cv2,numpy as np,json,sys
MV=json.load(open('/home/user/stalak/promo/hook-bandlab/assets/mouv.json')); D=9.6/np.tan(np.radians(19))
def rot(a,b,c):
    ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    return np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])
def pose(n):
    k='icJ' if n>300 else 'icA'; m=MV[k]['v'][n-MV[k]['a']]; R=rot(*m[3:6]); p=np.array(m[:3])-R@np.array([0,0,.655]); p[1]+=.06*(D-m[2])/D; return R,p
def ecran(n,P): # points locaux de l'icône -> pixels de l'image 720
    R,p=pose(n); P=np.asarray(P,float)*[1.017,1.022,1]; W=P@R.T+p; s=D/(D-W[:,2]); return np.stack([(W[:,0]*s*100+540)/1.5,(960-W[:,1]*s*100)/1.5],1)
def g(f,n):
    i=cv2.imread(f%n); return i
def redresse(i,n,x0,x1,y0,y1,pas,z=.6545):
    k=i.shape[1]/720; q=np.array([[x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z]]); e=(ecran(n,q)*k+(k-1)/2).astype(np.float32); W,H=int((x1-x0)/pas),int((y1-y0)/pas)
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[W,0],[W,H],[0,H]]),e); return cv2.warpPerspective(i,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
if __name__=='__main__':
    L=[int(v) for v in sys.argv[1].split(',')]; x0,x1,y0,y1,pas=[float(v) for v in sys.argv[2].split(',')]; R=[]
    for n in L: R.append(np.vstack([redresse(g(f,n),n,x0,x1,y0,y1,pas) for f in ('/tmp/rh/%04d.png',sys.argv[4]+'/%04d.jpg')]))
    cv2.imwrite(sys.argv[3],np.hstack(R),[1,93])
