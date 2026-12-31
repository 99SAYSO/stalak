import sys; sys.path.insert(0,'/tmp'); from ridE import *
def ecran(img,f,W=4.62,H=9.43):
    R,P=repere(f); c=np.array([[-W/2,H/2],[W/2,H/2],[W/2,-H/2],[-W/2,-H/2]]); w=np.stack([c[:,0]-.049,c[:,1]+.137,np.full(4,-.549)],1)@R.T+P; s=D/(D-w[:,2]); e=img.shape[1]/720; q=np.stack([(540+w[:,0]*100*s)/1.5*e,(960-w[:,1]*100*s)/1.5*e],1).astype(np.float32); return cv2.warpPerspective(img,cv2.getPerspectiveTransform(q,np.float32([[0,0],[620,0],[620,1280],[0,1280]])),(620,1280),flags=cv2.INTER_CUBIC)
if __name__=='__main__':
    a=np.median(np.stack([ecran(orig(f),f) for f in (287,288,289,290,291)]),0).astype(np.uint8); b=ecran(cv2.imread('/tmp/n5/0290.jpg'),290); cv2.imwrite('/tmp/v/ecrE-orig.png',a)
    for q in (a,b):
        for y in range(0,1280,100): cv2.line(q,(0,y),(14,y),(0,255,255),2); cv2.putText(q,str(y),(16,y+8),0,.5,(0,255,255),1)
        for x in range(0,620,100): cv2.line(q,(x,0),(x,14),(0,255,255),2)
    cv2.imwrite('/tmp/v/ecrE.jpg',np.hstack([a,b]),[1,92])
