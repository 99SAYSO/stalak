import cv2,numpy as np,sys
for n in sys.argv[1].split(','):
    n=int(n); o=cv2.imread('/tmp/rh/%04d.png'%n); print(n)
    for y in [int(v) for v in sys.argv[2].split(',')]: print('%4d'%y,' '.join('%02x%02x%02x'%tuple(int(v) for v in np.median(o[max(0,y-3):y+4,max(0,x-5):x+6].reshape(-1,3),0)[::-1]) for x in range(10,720,50)))
