import sys; sys.path.insert(0,'/tmp')
from rect import *
R=[]
for n in (0,30,45,560):
    R.append(np.vstack([redresse(g(f,n),n,3.506-1.75,3.506+1.75,3.518-1.75,3.518+1.75,.0073,1.3) for f in ('/tmp/rh/%04d.png','/tmp/n1/%04d.jpg')]))
cv2.imwrite('/tmp/v/der/cx.jpg',np.hstack(R),[1,93])
R=[]
for n in (0,30,75): R.append(np.vstack([redresse(g(f,n),n,-1.9,.6,.2,2.6,.0042) for f in ('/tmp/rh/%04d.png','/tmp/n1/%04d.jpg')]))
cv2.imwrite('/tmp/v/der/gl.jpg',np.hstack(R),[1,93])
