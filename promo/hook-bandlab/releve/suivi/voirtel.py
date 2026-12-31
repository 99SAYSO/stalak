# voirtel.py nom sortie k images... : vue de face, original, avec règle
import sys; sys.path.insert(0,'/tmp'); from telu import *
n,out,k=sys.argv[1],sys.argv[2],float(sys.argv[3]); w,h,z=DIM[n]; R=[]
for f in [int(v) for v in sys.argv[4:]]:
    u0,v0,u1,v1=-w/2-.5,-h/2-.5,w/2+.5,h/2+.5; q=vue(orig(f),n,f,z,u0,v0,u1,v1,k)
    for x in (-w/2,w/2): cv2.line(q,(int((x-u0)*k),0),(int((x-u0)*k),12),(0,255,255),1)
    for y in (-h/2,h/2): cv2.line(q,(0,int((v1-y)*k)),(12,int((v1-y)*k)),(0,255,255),1)
    cv2.putText(q,str(f),(16,22),0,.6,(0,255,255),2); R.append(q)
cv2.imwrite(out,np.hstack(R),[1,92]); print(np.hstack(R).shape)
