# écran du téléphone des plans G vu de face, à l'échelle de la toile 620 x 1280
import sys; sys.path.insert(0,'/tmp'); from cadres import *
def face(n,f,W=4.89,H=9.66,k=1): m=pose(n,f); src,_=pj(m,np.array([[-W/2,H/2,0],[W/2,H/2,0],[W/2,-H/2,0],[-W/2,-H/2,0]])); w,h=int(620*k),int(1280*k); return cv2.warpPerspective(orig(f),cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(src)),(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
if __name__=='__main__':
    L=[]
    for n,f in (('telG',404),('telG',421),('telG2',435),('telG2',440),('telG2',447)):
        q=face(n,f); cv2.imwrite('/tmp/v/ecr%d.png'%f,q)
        for y in range(0,1280,100): cv2.line(q,(0,y),(14,y),(0,255,255),2); cv2.putText(q,str(y),(16,y+8),0,.5,(0,255,255),1)
        for x in range(0,620,100): cv2.line(q,(x,0),(x,14),(0,255,255),2)
        L.append(q[:920])
    cv2.imwrite('/tmp/v/ecransG.jpg',np.hstack(L),[1,91])
