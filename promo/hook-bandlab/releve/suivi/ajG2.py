import sys; sys.path.insert(0,'/tmp'); from ajuste import *
exec(open('/tmp/ajG.py').read().split('# cotes')[0].split('\n',1)[1])
def trace(im,m,dim,c,k=2):
    SW,SH,R=dim; L=[]
    for (x,y,a0) in ((SW/2-R,SH/2-R,0),(-SW/2+R,SH/2-R,90),(-SW/2+R,-SH/2+R,180),(SW/2-R,-SH/2+R,270)): L+= [(x+R*np.cos(np.radians(a0+t)),y+R*np.sin(np.radians(a0+t))) for t in range(0,91,10)]
    cv2.polylines(im,[np.round(px(m,L)*k*8).astype(np.int32)],True,c,1,cv2.LINE_AA,3)
if __name__=='__main__':
    dim=(4.89,9.72,.33); R=[]
    for f in [int(v) for v in sys.argv[1].split(',')]:
        m,r,n=ajuste(g(f),depuis('telG',f),dim,masque=note); print(f,np.round(m,3).tolist(),round(r,2),n)
        im=cv2.resize(orig(f),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); trace(im,m,dim,(0,255,0)); R.append(im[600:2240,260:1180])
    cv2.imwrite('/tmp/v/der/aj.jpg',np.hstack(R),[1,90])
