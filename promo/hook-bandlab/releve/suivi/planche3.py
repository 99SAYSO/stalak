import cv2, numpy as np, sys, os
# original au-dessus, le nôtre en dessous : planche(de, a, pas)
def planche(images, sortie, l=212, cols=9):
    h=l*16//9; R=[]
    for i in range(0,len(images),cols):
        a,b=[],[]
        for n in images[i:i+cols]:
            o=cv2.imread(f'/tmp/rh/{n:04d}.png'); p=cv2.imread(f'/tmp/im3/{n:04d}.jpg')
            o=np.zeros((h,l,3),np.uint8) if o is None else cv2.resize(o,(l,h),interpolation=cv2.INTER_AREA)
            p=np.zeros((h,l,3),np.uint8) if p is None else cv2.resize(p,(l,h),interpolation=cv2.INTER_AREA)
            cv2.putText(o,str(n),(6,h-8),0,.55,(255,0,255),2); a.append(o); b.append(p)
        while len(a)<cols: a.append(np.zeros((h,l,3),np.uint8)); b.append(np.zeros((h,l,3),np.uint8))
        R+= [np.hstack(a),np.hstack(b),np.full((8,l*cols,3),255,np.uint8)]
    cv2.imwrite(sortie,np.vstack(R),[1,88])
if __name__=='__main__':
    de,a,pas=map(int,sys.argv[1:4]); planche(list(range(de,a+1,pas)),sys.argv[4])
