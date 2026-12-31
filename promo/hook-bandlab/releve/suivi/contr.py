# contr.py sortie x0,y0,x1,y1 k par_ligne gain gamma images... : original seul, contraste monté, règle en px
import cv2,numpy as np,sys
o=sys.argv[1]; x0,y0,x1,y1=[int(v) for v in sys.argv[2].split(',')]; k=float(sys.argv[3]); n=int(sys.argv[4]); g,ga=float(sys.argv[5]),float(sys.argv[6]); R=[]; L=[]
for a in sys.argv[7:]:
    p=a if '/' in a else '/tmp/rh/%04d.png'%int(a); i=cv2.imread(p); e=i.shape[1]/720; i=i[int(y0*e):int(y1*e),int(x0*e):int(x1*e)]; i=cv2.resize(i,(int((x1-x0)*k),int((y1-y0)*k)),interpolation=cv2.INTER_AREA); i=np.clip((i/255.)**ga*255*g,0,255).astype(np.uint8)
    for y in range((y0//50+1)*50,y1,50): cv2.line(i,(0,int((y-y0)*k)),(8,int((y-y0)*k)),(255,255,255),1); cv2.putText(i,str(y),(10,int((y-y0)*k)+4),0,.35,(255,255,255),1)
    for x in range((x0//100+1)*100,x1,100): cv2.line(i,(int((x-x0)*k),i.shape[0]-8),(int((x-x0)*k),i.shape[0]),(255,255,255),1); cv2.putText(i,str(x),(int((x-x0)*k)+2,i.shape[0]-2),0,.35,(255,255,255),1)
    cv2.putText(i,a.split('/')[-1][:8],(45,16),0,.5,(0,255,255),1); L.append(i)
while len(L)%n: L.append(np.zeros_like(L[0]))
for a in range(0,len(L),n): R.append(np.hstack(L[a:a+n]))
cv2.imwrite(o,np.vstack(R),[1,92])
