import sys,numpy as np,cv2
sys.path.insert(0,'/tmp')
def quad(p,r=.504):
    cx,cy,h,a=p; w=h*r; c,s=np.cos(a),np.sin(a); return np.array([(cx+u*c-v*s,cy+u*s+v*c) for u,v in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))])
def dessine(L,sortie,l=900,box=(0,420,720,1060),src='/tmp/rh/%04d.png'):
    R=[]
    for n,ps in L:
        im=cv2.imread(src%n); im=im if im.shape[1]==720 else cv2.resize(im,(720,1280),interpolation=cv2.INTER_AREA); x0,y0,x1,y1=box; k=l/(x1-x0); c=cv2.resize(im[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
        for p in ps: cv2.polylines(c,[np.round((quad(p)-(x0,y0))*k*8).astype(np.int32)],True,(255,255,0),1,cv2.LINE_AA,3)
        cv2.putText(c,str(n),(10,30),0,.9,(0,0,255),2); R.append(c)
    while len(R)%2: R.append(np.zeros_like(R[0]))
    cv2.imwrite(sortie,np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]),[1,90])
if __name__=='__main__':
    dessine([(476,[(188.5,737.7,528.8,-.084),(524.6,720.9,525.2,.088)]),(478,[(145.1,739.5,520,-.096),(566,727,520,.098)]),(483,[(139.6,752,540,-.088),(574.6,740.7,532.6,.117)]),(492,[(126.7,717.6,489.7,-.067),(576.5,741.4,517.5,.117)])],'/tmp/v/fin/cv.jpg')
