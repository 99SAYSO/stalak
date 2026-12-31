# écarts des étiquettes image par image, par couleur : etiqB.py de a dossier [seuil]
import cv2,numpy as np,sys
de,a,d=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; S=float(sys.argv[4]) if len(sys.argv)>4 else 4
T={'rose':(166,179,90,150),'vert':(74,86,110,150),'jaune':(26,31,150,140),'bleu':(110,122,55,130),'cyan':(90,99,95,130),'orange':(15,21,120,130),'violet':(139,149,55,130),'or':(22,25,110,130)}
def blobs(i):
    i=cv2.resize(i,(720,1280),interpolation=cv2.INTER_AREA if i.shape[1]>720 else cv2.INTER_LINEAR); h=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); R={}
    for n,(h0,h1,s0,v0) in T.items():
        m=cv2.inRange(h,(h0,s0,v0),(h1,255,255)); m[:415]=0; m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); k,_,st,c=cv2.connectedComponentsWithStats(m); R[n]=[(c[j][0],c[j][1],st[j][4],*st[j][:4]) for j in range(1,k) if st[j][4]>160]
    return R
for f in range(de,a+1):
    A,B=blobs(cv2.imread('/tmp/rh/%04d.png'%f)),blobs(cv2.imread(d+'/%04d.jpg'%f)); o=[]
    for n in T:
        ra,rb=A[n][:],B[n][:]
        for p in sorted(ra,key=lambda q:-q[2]):
            if not rb: o.append('%s absent chez nous (%d,%d) %d'%(n,p[0],p[1],p[2])) if p[2]>400 else 0; continue
            q=min(rb,key=lambda z:np.hypot(z[0]-p[0],z[1]-p[1])); e=np.hypot(q[0]-p[0],q[1]-p[1])
            if e>60: o.append('%s absent chez nous (%d,%d) %d'%(n,p[0],p[1],p[2])) if p[2]>400 else 0; continue
            rb.remove(q)
            if e>S or not .82<q[2]/p[2]<1.22: o.append('%s (%d,%d) d=(%+.0f,%+.0f) aire %.2f'%(n,p[0],p[1],q[0]-p[0],q[1]-p[1],q[2]/p[2]))
        for q in rb:
            if q[2]>400: o.append('%s en trop (%d,%d) %d'%(n,q[0],q[1],q[2]))
    if o: print(f,' | '.join(o))
