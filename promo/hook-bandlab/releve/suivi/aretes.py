import cv2,numpy as np,sys
# le nôtre en gris clair, les contours de l'original par-dessus en magenta
def une(n,d,l,box):
    x0,y0,x1,y1=box; a=cv2.imread(f'/tmp/rh/{n:04d}.png'); b=cv2.imread(f'{d}/{n:04d}.jpg'); b=b if b.shape[1]==720 else cv2.resize(b,(720,1280),interpolation=cv2.INTER_AREA); a,b=a[y0:y1,x0:x1],b[y0:y1,x0:x1]
    g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY); o=cv2.cvtColor((g*.55+110).clip(0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR); e=np.max([cv2.Canny(cv2.GaussianBlur(c,(0,0),1.6),18,48) for c in cv2.split(a)],0); o[cv2.dilate(e,np.ones((2,2),np.uint8))>0]=(200,0,220)
    k=l/(x1-x0); o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); cv2.putText(o,str(n),(6,22),0,.7,(0,0,255),2); return o
if __name__=='__main__':
    N=list(map(int,sys.argv[1].split(','))); box=tuple(map(int,sys.argv[3].split(','))); l=int(sys.argv[4]); cols=int(sys.argv[5]); d=sys.argv[6] if len(sys.argv)>6 else '/tmp/im3'
    I=[une(n,d,l,box) for n in N]; 
    while len(I)%cols: I.append(np.zeros_like(I[0]))
    cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[i:i+cols]) for i in range(0,len(I),cols)]),[1,90])
