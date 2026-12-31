import cv2,numpy as np,sys
def bord(n,cote,rg,dep,pas,d='rh',e='png'):
    s=cv2.imread(f'{d}/{n:04d}.{e}'); s=cv2.resize(s,(720,1280)) if s.shape[1]!=720 else s; s=s.astype(float); w=s.min(2) # blanc : les trois couleurs sont hautes
    P=[]
    for a in rg:
        p=dep(a) if callable(dep) else dep; prev=None
        for i in range(260):
            q=p+pas*i
            v=w[int(a),int(q)] if cote=='x' else w[int(q),int(a)]
            if prev is not None and v<120<=prev: 
                f=(prev-120)/(prev-v); P.append((a,q-pas+pas*f)); break
            prev=v
    P=np.array(P); A=np.polyfit(P[:,0],P[:,1],1)
    for _ in range(4): r=P[:,1]-np.polyval(A,P[:,0]); ok=abs(r)<max(1.2,2*np.median(abs(r))); A=np.polyfit(P[ok,0],P[ok,1],1)
    return A,ok.sum()
if __name__=='__main__':
    for n,yb in ((525,920),(537,920),(515,920),(497,880),(496,880),(498,880)):
        d,_=bord(n,'x',range(690,yb,4),515,1); g,_=bord(n,'x',range(690,1000 if n>505 else 940,4),175,-1); b,_=bord(n,'y',range(170,380,4),1000 if n>505 else 930,1)
        print(n,'droite x=%.4f y+%.1f'%tuple(d),' y600->%.1f y900->%.1f'%(np.polyval(d,600),np.polyval(d,900)),' gauche y600->%.1f y900->%.1f y1050->%.1f'%(np.polyval(g,600),np.polyval(g,900),np.polyval(g,1050)),' bas x170->%.1f x370->%.1f x560->%.1f'%(np.polyval(b,170),np.polyval(b,370),np.polyval(b,560)))
